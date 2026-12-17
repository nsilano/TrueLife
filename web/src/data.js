// ---------- World data (tables the engine reads) ----------
const MALE=["Aaron","Adrian","Ali","Andre","Ben","Caleb","Carlos","Dante","David","Diego","Eli","Elias","Ethan","Felix","Gabriel","Hassan","Henry","Hugo","Isaac","Jack","James","Jamal","Jonah","Jun","Kai","Kenji","Leo","Liam","Lucas","Marco","Mateo","Max","Miles","Milo","Nate","Noah","Omar","Oscar","Owen","Rafael","Ravi","Rory","Sam","Santiago","Theo","Tomas","Victor","Wes","Xavier","Zane"];
const FEMALE=["Abby","Aisha","Alma","Amara","Ana","Bea","Chloe","Clara","Dana","Daria","Elena","Ella","Emma","Eva","Fatima","Gemma","Grace","Hana","Ivy","Jade","Julia","June","Kira","Layla","Lena","Lila","Lucia","Maya","Mei","Mia","Nadia","Nina","Nora","Olive","Paige","Priya","Quinn","Rosa","Ruby","Sara","Selin","Sofia","Tess","Uma","Vera","Wren","Yara","Yuki","Zara","Zoe"];
const LAST=["Abbott","Alvarez","Ashby","Bauer","Bell","Brennan","Castillo","Chen","Cole","Dalton","Diaz","Ellison","Ferreira","Fischer","Flores","Garner","Grant","Hale","Hayes","Ito","Jensen","Kapoor","Kim","Larsen","Lowe","Marsh","Mendez","Moreau","Nakamura","Novak","Okafor","Ortiz","Park","Patel","Quinlan","Reyes","Rossi","Santos","Shaw","Silva","Sloane","Tanaka","Torres","Vance","Walsh","Webb","Whitlock","Yilmaz","Young","Zhou"];
// Minimum age to get a driver's license by country (and a flavor note shown when the prompt appears).
const DRIVE={"United States":[16,"Most states let you test at 16."],"Canada":[16,"Provinces run graduated licensing."],"United Kingdom":[17,"You can drive from 17, on the left side of the road."],"Ireland":[17,"You'll need your learner permit and a lot of lessons."],
"Australia":[17,"Provisional licenses start around 17, and you'll log supervised hours."],"New Zealand":[16,"Your restricted license opens up at 16."],"Germany":[18,"Driving school there is thorough and pricey."],"France":[18,"Expect a long theory course and a strict exam."],
"Spain":[18,"You'll go through an autoescuela first."],"Italy":[18,"Theory and practical tests at 18."],"Netherlands":[18,"Lessons are pricey, but biking is free."],"Sweden":[18,"Driving school and a risk-awareness course."],"Norway":[18,"A long course including a skid-pan day."],
"Mexico":[18,"Test rules vary by state."],"Brazil":[18,"A medical exam and driving school come first."],"Argentina":[17,"Younger drivers can start at 17."],"Japan":[18,"Driving school is almost mandatory and expensive."],"South Korea":[18,"Written and road tests at 18."],
"China":[18,"The written test is famously long."],"India":[18,"Learner's permit first, then the road test."],"Singapore":[18,"Lessons and a strict test."],"United Arab Emirates":[18,"A driving institute is part of the process."],"South Africa":[18,"Learner's license first, then the road test."],
"Nigeria":[18,"Expect a busy testing center."],"Egypt":[18,"Expect a lot of paperwork."],"Kenya":[18,"Driving school and a road test."]};
const driveAge=()=>(DRIVE[C().country]||[18])[0];
const COUNTRIES={
"United States":["New York","Los Angeles","Chicago","Houston","Miami","Seattle","Austin","Boston","Denver","Atlanta","Salt Lake City","Boise","Asheville","Fairbanks"],
"Canada":["Toronto","Vancouver","Montreal","Calgary","Ottawa","Halifax","Winnipeg","Whitehorse","St. John's"],
"United Kingdom":["London","Manchester","Edinburgh","Cardiff","Belfast","Bristol","Liverpool","Inverness"],
"Ireland":["Dublin","Cork","Galway","Limerick","Killarney"],
"Australia":["Sydney","Melbourne","Brisbane","Perth","Adelaide","Hobart","Darwin","Alice Springs"],
"New Zealand":["Auckland","Wellington","Christchurch","Queenstown"],
"Germany":["Berlin","Munich","Hamburg","Cologne","Frankfurt","Leipzig"],
"France":["Paris","Lyon","Marseille","Bordeaux","Nice","Strasbourg"],
"Spain":["Madrid","Barcelona","Seville","Valencia","Bilbao"],
"Italy":["Rome","Milan","Naples","Florence","Venice","Palermo"],
"Netherlands":["Amsterdam","Rotterdam","Utrecht","The Hague"],
"Sweden":["Stockholm","Gothenburg","Malmö","Uppsala"],
"Norway":["Oslo","Bergen","Tromsø"],
"Mexico":["Mexico City","Guadalajara","Monterrey","Cancún","Oaxaca"],
"Brazil":["São Paulo","Rio de Janeiro","Brasília","Salvador","Recife"],
"Argentina":["Buenos Aires","Córdoba","Mendoza"],
"Japan":["Tokyo","Osaka","Kyoto","Sapporo","Fukuoka"],
"South Korea":["Seoul","Busan","Incheon","Jeju"],
"China":["Beijing","Shanghai","Shenzhen","Chengdu","Hong Kong"],
"India":["Mumbai","Delhi","Bengaluru","Chennai","Kolkata","Jaipur"],
"Singapore":["Singapore"],
"United Arab Emirates":["Dubai","Abu Dhabi"],
"South Africa":["Johannesburg","Cape Town","Durban","Pretoria"],
"Nigeria":["Lagos","Abuja","Port Harcourt"],
"Egypt":["Cairo","Alexandria","Luxor"],
"Kenya":["Nairobi","Mombasa"]};
const CODES={"United States":"US","Canada":"CA","United Kingdom":"GB","Ireland":"IE","Australia":"AU","New Zealand":"NZ","Germany":"DE","France":"FR","Spain":"ES","Italy":"IT","Netherlands":"NL","Sweden":"SE","Norway":"NO","Mexico":"MX","Brazil":"BR","Argentina":"AR","Japan":"JP","South Korea":"KR","China":"CN","India":"IN","Singapore":"SG","United Arab Emirates":"AE","South Africa":"ZA","Nigeria":"NG","Egypt":"EG","Kenya":"KE"};
const flagOf=k=>CODES[k]?String.fromCodePoint(...[...CODES[k]].map(ch=>127397+ch.charCodeAt(0))):"🌍";
const CITIES=Object.values(COUNTRIES).flat().concat(["Juniper Bay","Port Cassel","Brightwater","Ashford Hollow","New Harlow","Silvermere","Kestrel Point","Oakhaven","Lumen City","Fairhaven Heights","Stonebridge","Westmarch"]);
const MAJORS=["Accounting","Biology","Business","Chemistry","Computer Science","Criminal Justice","Economics","Education","Engineering","Fine Arts","Journalism","Law & Policy","Nursing","Psychology"];
const SCI=["Biology","Chemistry","Nursing"];
const PET_NAMES=["Biscuit","Pepper","Mochi","Juniper","Waffles","Scout","Clover","Bean","Ziggy","Olive","Noodle","Pip","Maple","Ranger","Tofu","Luna","Pickle","Echo"];
const STATS=["health","mood","smarts","charm","energy"];
const MINUS="−";

// id: [name, health drain, mood drain, energy drain, yearly natural cure, doctor cure]
const CONDS={};
[["flu","Flu",4,3,10,.8,.95],["cold","Common cold",1,2,5,.95,1],["broken_arm","Broken arm",3,4,5,.9,1],
 ["broken_leg","Broken leg",4,5,15,.85,1],["concussion","Concussion",4,4,10,.8,.95],
 ["asthma","Asthma",2,0,10,.05,.2],["migraines","Migraines",1,5,8,.15,.5],["acne","Acne",0,4,0,.4,.7],
 ["back_pain","Back pain",2,4,8,.2,.5],["insomnia","Insomnia",2,5,20,.3,.6],["depression","Depression",2,12,15,.15,.45],
 ["anxiety","Anxiety",1,8,10,.2,.5],["high_blood_pressure","High blood pressure",2,0,5,.05,.4],["diabetes","Diabetes",3,2,8,0,.15],
 ["arthritis","Arthritis",2,4,12,0,.2],["heart_disease","Heart disease",5,3,12,0,.3],["cancer","Cancer",9,10,20,.02,.35],
 ["lung_cancer","Lung cancer",10,10,20,.01,.25],["liver_disease","Liver disease",6,4,12,0,.25],["obesity","Obesity",2,3,10,.05,.1],
 ["pneumonia","Pneumonia",6,5,20,.5,.9],["dementia","Dementia",2,6,10,0,0]]
 .forEach(([id,name,h,m,e,nc,dc])=>CONDS[id]={id,name,h,m,e,nc,dc});

const HOMES={
 parents:{name:"Living with family",kind:"parents",mood:0},
 homeless:{name:"Homeless",kind:"none",mood:-15},
 studio:{name:"Studio apartment",kind:"rent",rent:10800,mood:0},
 apartment:{name:"Apartment",kind:"rent",rent:18000,mood:3},
 penthouse:{name:"Luxury apartment",kind:"rent",rent:48000,mood:6},
 starter:{name:"Starter home",kind:"own",price:260000,mood:5},
 family:{name:"Family house",kind:"own",price:520000,mood:7},
 mansion:{name:"Mansion",kind:"own",price:2800000,mood:12}};

const CARS={
 beater:{name:"Used hatchback",price:5500,mood:0},
 sedan:{name:"New sedan",price:26000,mood:1},
 suv:{name:"SUV",price:42000,mood:2},
 sports:{name:"Sports car",price:95000,mood:4},
 luxury:{name:"Luxury car",price:170000,mood:5}};

// Trips are planned in a popup: pick a destination (opts) and a class (tiers). Cost = base x tier mult; effects scale with tier quality q.
const TRIPS={
 vacation:{name:"Vacation",title:"Vacation Planning",pick1:"Pick your destination",pick2:"Pick your class of travel",icon:"plane",
  opts:{lisbon:{name:"Lisbon, Portugal",base:2200,mood:9,stress:18,learn:1,text:"You wandered Lisbon's hills, ate far too many pastries and rode a rattling yellow tram."},
   bali:{name:"Bali, Indonesia",base:3000,mood:11,stress:24,text:"You spent a week among rice terraces and quiet beaches in Bali."},
   cancun:{name:"Cancun, Mexico",base:1800,mood:9,stress:18,text:"You soaked up the sun on a Cancun beach and never once checked your phone."},
   paris:{name:"Paris, France",base:3200,mood:10,stress:16,charm:1,learn:1,text:"You walked along the river in Paris and ate a croissant on every corner."},
   tokyo:{name:"Tokyo, Japan",base:3800,mood:11,stress:16,learn:2,text:"You explored Tokyo's neon streets, tiny restaurants and quiet temples."},
   alps:{name:"Swiss Alps (ski)",base:3600,mood:10,stress:20,fitness:3,risk:.08,cond:"broken_leg",hurt:"You went skiing and broke your leg on the first day.",text:"You hit the slopes for a week and warmed up with hot chocolate."},
   patagonia:{name:"Patagonia (hiking)",base:2800,mood:11,stress:22,charm:1,fitness:2,risk:.06,cond:"flu",hurt:"You backpacked through Patagonia and came home with a nasty bug.",text:"You hiked under enormous skies with nothing but a map."}},
  tiers:{budget:{name:"Budget",mult:.5,q:.6},economy:{name:"Economy",mult:1,q:1},business:{name:"Business",mult:2.2,q:1.3},first:{name:"First",mult:4,q:1.6}}},
 cruise:{name:"Cruise",title:"Cruise Planning",pick1:"Pick your cruise",pick2:"Pick your cabin type",icon:"vehicle",
  opts:{fjords:{name:"Northern Fjords Cruise",base:4500,mood:11,stress:24,text:"You sailed past glaciers and waterfalls and ate far too many desserts."},
   med:{name:"Mediterranean Cruise",base:5200,mood:12,stress:26,learn:1,text:"You hopped between sunny ports and old harbor towns."},
   islands:{name:"Island Hopper Cruise",base:3800,mood:11,stress:24,text:"You drifted between little islands and snorkeled every morning."}},
  tiers:{interior:{name:"Interior",mult:.7,q:.8},oceanview:{name:"Ocean View",mult:1,q:1},balcony:{name:"Balcony",mult:1.6,q:1.25},suite:{name:"Suite",mult:3,q:1.6}}},
 fantasy:{name:"Fantasy Vacation",title:"Fantasy Planning",pick1:"Pick your fantasy",pick2:"Pick your package",icon:"star",
  opts:{island:{name:"Private Island Retreat",base:24000,mood:20,stress:45,charm:2,text:"You had a whole island to yourself, a private chef and a hammock with your name on it."},
   safari:{name:"Grand Safari",base:28000,mood:20,stress:40,charm:2,learn:2,text:"You watched lions at sunrise from a luxury tent."},
   polar:{name:"Polar Expedition",base:32000,mood:19,stress:40,fitness:2,text:"You crossed an ice field with a guide and woke up under the northern lights."},
   castle:{name:"Castle Weekend",base:20000,mood:18,stress:38,charm:3,text:"You lived like royalty in a castle with a butler named Edmund."},
   orbit:{name:"Edge of Space Flight",base:40000,mood:24,stress:45,charm:2,learn:2,text:"You floated weightless and watched the curve of the Earth."}},
  tiers:{classic:{name:"Classic",mult:1,q:1},deluxe:{name:"Deluxe",mult:2,q:1.25},ultimate:{name:"Ultimate",mult:4,q:1.5}}}};

const HOBBIES={
 music:{name:"Music",lines:["You practiced guitar until your fingers ached.","You learned a new song on the piano.","You jammed with some local musicians."],charm:1},
 art:{name:"Painting",lines:["You painted a sunset. It actually looks like a sunset.","You filled a whole sketchbook.","You took a pottery class."],mood:2},
 coding:{name:"Coding",lines:["You built a tiny app over the weekend.","You stayed up late fixing one bug.","You learned a new programming language."],learn:2},
 cooking:{name:"Cooking",lines:["You cooked an elaborate dinner from scratch.","You finally mastered homemade bread.","You hosted a dinner party."],health:1},
 sports:{name:"Sports",lines:["You joined a pickup basketball game.","You played a long tennis match.","You trained with a local soccer club."],fitness:3},
 writing:{name:"Writing",lines:["You wrote a short story.","You kept a daily journal.","You started drafting a novel."],learn:1}};

// Diet, exercise, sleep, drinking options and their direct effects.
const DIETS={junk:{name:"Junk food",food:3000},normal:{name:"Normal",food:4500},healthy:{name:"Healthy",food:6500}};
const EXERCISE={none:{name:"None",fit:30},light:{name:"Light",fit:40},regular:{name:"Regular",fit:60},intense:{name:"Intense",fit:80}};
const SLEEP={short:{name:"Too little"},normal:{name:"Enough"}};
const DRINK={none:{name:"Never",cost:0},social:{name:"Socially",cost:800},heavy:{name:"Heavily",cost:3000}};

// Crimes: minimum age, take range, base catch chance, adult prison years if convicted.
const CRIMES=[
 {id:"shoplift",charge:"shoplifting",name:"Shoplift",minAge:10,take:[10,300],catch:.25,years:[0,0],verbs:["shoplift headphones","pocket a bottle of perfume","swipe candy from the corner store"]},
 {id:"pickpocket",charge:"pickpocketing",name:"Pickpocket",minAge:12,take:[30,800],catch:.3,years:[0,1],verbs:["pickpocket a tourist","lift a wallet on the subway"]},
 {id:"burglary",charge:"burglary",name:"Burglary",minAge:14,take:[400,9000],catch:.35,years:[1,4],verbs:["break into a house","burglarize an empty office"]},
 {id:"cartheft",charge:"car theft",name:"Grand Theft Auto",minAge:16,take:[2000,18000],catch:.4,years:[2,5],verbs:["steal a parked car","hotwire a convertible"]},
 {id:"scam",charge:"fraud",name:"Run a scam",minAge:18,take:[1000,40000],catch:.3,years:[2,6],smartsHelps:true,verbs:["run a phone scam","sell fake investment shares"]},
 {id:"bank",charge:"bank robbery",name:"Bank Robbery",minAge:18,take:[20000,300000],catch:.65,years:[8,20],verbs:["rob a bank"]},
 {id:"porch",charge:"mail theft",name:"Porch Pirate",minAge:12,take:[20,500],catch:.2,years:[0,0],verbs:["grab a package off a doorstep","swipe a delivery from a porch"]},
 {id:"mischief",charge:"vandalism",name:"Mischief",minAge:6,take:[0,0],catch:.2,years:[0,0],verbs:["toilet-paper a neighbor's tree","spray paint a wall","prank call the whole street"]},
 {id:"hack",charge:"computer crime",name:"Hack",minAge:14,take:[2000,90000],catch:.3,years:[2,8],smartsHelps:true,verbs:["break into a company's servers","hack a stranger's online account"]},
 {id:"embezzle",charge:"embezzlement",name:"Embezzle",minAge:18,take:[0,0],catch:.3,years:[3,12],smartsHelps:true,needJob:true,verbs:["skim money from your employer's accounts"]},
 {id:"hitman",charge:"contract killing",name:"Hitman",minAge:18,take:[30000,150000],catch:.5,years:[12,30],guilt:20,verbs:["take a contract job"]},
 {id:"murder",charge:"murder",name:"Murder",minAge:16,take:[0,0],catch:.6,years:[15,40],guilt:40,verbs:["do something unforgivable"]}];

const PETS={dog:{life:[10,15],cost:400,mo:90,ic:"dog",noun:"Dog",baby:"Puppy"},cat:{life:[12,18],cost:250,mo:60,ic:"cat",noun:"Cat",baby:"Kitten"},rabbit:{life:[7,11],cost:120,mo:25,ic:"pet_rabbit",noun:"Rabbit",baby:"Baby Rabbit"},parrot:{life:[20,40],cost:600,mo:40,ic:"pet_parrot",noun:"Bird",baby:"Chick"},hamster:{life:[2,3],cost:40,mo:12,ic:"hamster",noun:"Hamster",baby:"Baby Hamster"},guinea:{life:[5,8],cost:40,mo:15,ic:"hamster",noun:"Guinea Pig",baby:"Baby Guinea Pig"},fish:{life:[3,8],cost:15,mo:6,ic:"goldfish",noun:"Fish",baby:"Baby Fish"},rat:{life:[2,4],cost:25,mo:10,ic:"hamster",noun:"Rat",baby:"Baby Rat"},horse:{life:[25,35],cost:4000,mo:450,ic:"horse",noun:"Horse",baby:"Foal"},exotic:{life:[12,40],cost:8000,mo:2000,ic:"paw",noun:"Exotic Pet",baby:"Baby"}};
const PET_MAX=6;
const PET_BREEDS={
 cat:["Abyssinian Cat","American Shorthair Cat","Bengal Cat","Birman Cat","Chartreux Cat","Himalayan Cat","Maine Coon Cat","Persian Cat","Ragdoll Cat","Savannah Cat","Siamese Cat","Sphynx Cat"],
 dog:["Alaskan Malamute","Australian Cattle Dog","Basset Hound","Beagle","Bernese Mountain Dog","Bichon Frise","Bloodhound","Bluetick Coonhound","Boston Terrier","Boxer","Bulldog","Corgi","Dachshund","German Shepherd","Golden Retriever","Husky","Labrador Retriever","Pointer","Poodle","Pug","Rottweiler","Shiba Inu","Greyhound","Border Collie"],
 horse:["Arabian Horse","American Quarter Horse","Appaloosa Horse","Thoroughbred Horse","Clydesdale Horse","Mustang Horse"]};
const PET_COLORS={dog:["Brown","Black","Golden","White","Brown & White","Black & Tan","Gray","Cream"],cat:["Orange","Black","Gray","White","Calico","Brown Tabby","Cream"],horse:["Chestnut","Bay","Black","Gray","Palomino","Pinto"],other:["Brown","White","Gray","Spotted","Tan"]};
const PET_COST_RANGE={cat:[300,1800],dog:[350,3000],horse:[2500,16000]};
// [kind, animal, species word, price range, monthly expense, life]
const EXOTICS=[["Big Cat","Bengal tiger",[9000,14000],5000,[15,25]],["Big Cat","African lion",[10000,16000],5500,[15,25]],["Big Cat","Snow leopard",[8000,13000],4500,[15,25]],["Primate","Capuchin monkey",[4000,8000],900,[20,35]],["Primate","Lemur",[3000,6000],700,[15,25]],["Reptile","Ball python",[200,900],40,[20,30]],["Reptile","Green iguana",[100,400],40,[12,20]],["Reptile","Tortoise",[400,1500],40,[40,80]],["Mammal","Fennec fox",[1200,3500],250,[10,14]],["Mammal","Capybara",[1500,4000],300,[8,12]],["Mammal","Sugar glider",[150,500],30,[10,14]],["Bird","Peacock",[300,1200],80,[15,20]]];


// ---------- Education ----------
const EDU_LEVEL={none:0,diploma:1,associate:2,bachelor:3,master:4};
const EDU_NAME={none:"No diploma",diploma:"High school diploma",associate:"an associate degree",bachelor:"a bachelor's degree",master:"a master's degree"};
// needs: {lvl, fields?}. level 4 = graduate or professional.
const PROGRAMS={
 community:{name:"Community College",sub:"Take some local classes",icon:"school",years:2,tuition:3500,level:2,degree:"associate",degName:"Associate degree",needs:{lvl:"diploma"},major:true,keepJob:true,minSmarts:0,schools:["Riverbend Community College","Northgate Community College","Lakeshore Community College"]},
 university:{name:"University",sub:"Get a college degree",icon:"columns",years:4,tuition:9000,level:3,degree:"bachelor",degName:"Bachelor's degree",needs:{lvl:"diploma"},major:true,parents:true,minSmarts:35,schools:["Halloran University","Eastmere State University","Brightwater Institute"]},
 grad:{name:"Graduate School",sub:"Go deeper in your field",icon:"cap",years:2,tuition:15000,level:4,degree:"master",degName:"Master's degree",needs:{lvl:"bachelor"},sameField:true,minSmarts:55,schools:["Halloran Graduate College","Eastmere Graduate School"]},
 business:{name:"Business School",sub:"Study to be a business leader",icon:"chart",years:2,tuition:22000,level:4,degree:"mba",degName:"MBA",needs:{lvl:"bachelor"},minSmarts:60,keepJob:true,field:"Business",schools:["Whitlock School of Business","Kestrel Business Academy"]},
 med:{name:"Medical School",sub:"Study to be a doctor",icon:"cross",years:4,tuition:32000,level:4,degree:"md",degName:"Medical degree",needs:{lvl:"bachelor",fields:SCI},minSmarts:78,field:"Medicine",schools:["Kestrel Medical College","Oakhaven School of Medicine"]},
 dental:{name:"Dental School",sub:"Study to be a dentist",icon:"tooth",years:4,tuition:30000,level:4,degree:"dds",degName:"Dental degree",needs:{lvl:"bachelor",fields:SCI},minSmarts:72,field:"Dentistry",schools:["Westmarch Dental College"]},
 law:{name:"Law School",sub:"Study to be a lawyer",icon:"scale",years:3,tuition:26000,level:4,degree:"jd",degName:"Law degree",needs:{lvl:"bachelor"},minSmarts:68,field:"Law",schools:["Stonebridge Law School","Halloran School of Law"]},
 nursing:{name:"Nursing School",sub:"Study to be a nurse",icon:"heart",years:2,tuition:8000,level:2,degree:"rn",degName:"Nursing diploma",needs:{lvl:"diploma"},minSmarts:45,field:"Nursing",schools:["Mercy Valley Nursing College","Riverbend School of Nursing"]},
 vet:{name:"Veterinary School",sub:"Study to be a veterinarian",icon:"paw",years:4,tuition:30000,level:4,degree:"dvm",degName:"Veterinary degree",needs:{lvl:"bachelor",fields:SCI},minSmarts:72,field:"Veterinary medicine",schools:["Pinecrest College of Veterinary Medicine"]},
 trade:{name:"Trade School",sub:"Learn a skilled trade",icon:"wrench",years:1,tuition:7000,level:1,degree:"trade",degName:"Trade certificate",needs:{lvl:"diploma"},minSmarts:25,keepJob:true,field:"Skilled trades",schools:["Ironbridge Technical Institute","Cobalt Valley Trade School"]},
 bootcamp:{name:"Coding Bootcamp",sub:"Learn to code, fast",icon:"bolt",years:1,tuition:12000,level:1,degree:"bootcamp",degName:"Coding certificate",needs:{lvl:"diploma"},minSmarts:50,keepJob:true,field:"Software",schools:["Lantern Code Academy","Nimbus Bootcamp"]},
 culinary:{name:"Culinary School",sub:"Train to be a chef",icon:"cup",years:2,tuition:18000,level:2,degree:"culinary",degName:"Culinary diploma",needs:{lvl:"diploma"},minSmarts:30,field:"Culinary arts",schools:["Marigold Culinary Institute","Le Fournier Cooking School"]},
 academy:{name:"Police Academy",sub:"Train to wear the badge",icon:"shield",years:1,tuition:0,level:1,degree:"academy",degName:"Police academy certificate",needs:{lvl:"diploma"},minSmarts:40,clean:true,fit:45,field:"Law enforcement",schools:["Metro Police Academy"]},
 pharmacy:{name:"Pharmacy School",sub:"Study to be a pharmacist",icon:"pill",years:4,tuition:28000,level:4,degree:"pharmd",degName:"Pharmacy degree",needs:{lvl:"bachelor",fields:SCI},minSmarts:70,field:"Pharmacy",schools:["Copperton College of Pharmacy"]}};

const LICENSES={boat:{name:"Boating License",sub:"Operate a boat"},driver:{name:"Driver's License",sub:"Drive a car"},law:{name:"Law License",sub:"Pass the bar exam to practice law"},medical:{name:"Medical License",sub:"Earned by finishing a medical residency"},pilot:{name:"Pilot's License",sub:"Fly planes"}};
const SECTORS={
 starter:{name:"Starter Jobs",sub:"Part-time and odd jobs",icon:"star"},
 retail:{name:"Food & Retail",sub:"Kitchens, shops and service",icon:"bag"},
 trades:{name:"Trades & Transport",sub:"Hands-on work",icon:"wrench"},
 office:{name:"Office & Sales",sub:"Desks, phones and deals",icon:"doc"},
 finance:{name:"Finance",sub:"Banks, books and markets",icon:"chart"},
 tech:{name:"Technology",sub:"Code, networks and data",icon:"bolt"},
 medical:{name:"Medical",sub:"Hospitals and clinics",icon:"cross"},
 legal:{name:"Legal",sub:"Law firms and courts",icon:"scale"},
 education:{name:"Education",sub:"Schools and campuses",icon:"book"},
 public:{name:"Public Service",sub:"Protect and serve",icon:"shield"},
 military:{name:"Military",sub:"Serve your country",icon:"shield"},
 special:{name:"Special Careers",sub:"Fame, glory and long odds",icon:"star"},
 arts:{name:"Arts & Media",sub:"Create, perform, report",icon:"music"}};
const EMP={
 hospital:["Apex Hospital","Mercy Valley Medical Center","St. Linden Hospital"],clinic:["Brightwater Family Clinic","Willowmere Health Center"],
 lawfirm:["Dalton & Shaw LLP","Marsh Lowe Attorneys","Quinlan Legal Group"],court:["County Courthouse","District Court"],
 bank:["First Harbor Bank","Silvermere Savings","Copperton Trust"],corporate:["Novak Industries","Brennan & Cole","Larsen Global"],
 tech:["Lumen Labs","Kestrel Software","Halcyon Systems"],school:["Oakhaven Public Schools","Stonebridge Academy","Redfern Elementary"],
 campus:["Halloran University","Eastmere State"],police:["City Police Department","County Sheriff"],fire:["City Fire Department"],
 restaurant:["Marigold Diner","The Copper Spoon","Juniper Grill","Fairhaven Bistro"],store:["Corner Mart","Ashford Outfitters","Westmarch Market"],
 shop:["Hale Auto Works","Silva Plumbing","Nakamura Electric","Reyes Construction"],freight:["Port Cassel Freight","North Elsby Logistics"],
 media:["The Evening Courier","Lumen City Gazette","Brightwater Studios"],gov:["City Hall","County Services","State Parks Office"],
 airline:["Skyward Air","Meridian Airlines"],office:["Vance & Ito Partners","Moreau Group","Patel Associates"],home:["a local family","a neighbor"],
 realty:["Larkspur Realty","Stonebridge Homes"],military:["the Armed Forces"],mil_army:["the Army"],label:["Neon Harbor Records","Gold Vinyl Music"],agency:["Lumiere Model Agency","Aster & Vale Talent"],team:["Harbor Hawks","Lakeside Wolves","Summit City FC","Redwood Rovers"],raceteam:["Redline Racing","Apex Motorsport"],network:["StreamLine","Loopcast Network"],publisher:["Larkspur Press","Ink & Ember Books"],campaign:["the Campaign Office","Citizens for Change"],space:["the Orbital Space Agency"],mil_navy:["the Navy"],mil_air_force:["the Air Force"],mil_marines:["the Marines"],mil_coast_guard:["the Coast Guard"],hotel:["Grand Linden Hotel","The Harborview Inn","Aster Suites"],club:["Velvet Room","Club Neon","The Basement"],camp:["Lake Wenona Camp","Pine Ridge Summer Camp"],pool:["Riverside Pool","Aqua Park Community Pool"],golf:["Fairway Hills Golf Club","Eagle Ridge Links"],theater:["Starlight Cinemas","Bijou Theater"],farm:["Hollis Family Farm","Green Acres Farm"],arcade:["Pixel Palace","Tilt Arcade"],vetclinic:["Paws & Claws Veterinary","Happy Tails Animal Hospital"],gym:["Pulse Fitness","IronWorks Gym"],studio:["Kinetic Design Studio","Pixel & Pine"]};
const REJECT={
 audition:["{emp} watched your audition in total silence, then asked who let you in.","{emp} said \"don't call us, we'll call you.\" The number they gave you was a pizza place.","The casting folks at {emp} stifled a laugh, then stopped stifling it.","{emp} told you that you have a face for... something. They're still thinking about what.","{emp} said you were unique. It did not sound like a compliment."],
 generic:["{emp} read your résumé twice, asked if it was a prank, and called in coworkers to see.","{emp} sent your application back with a sticky note that just said \"Cute.\"","Someone at {emp} used your résumé to prop up a wobbly table.","The recruiter at {emp} looked at your qualifications, looked at the job, and slowly closed the door.","{emp} said they'd keep your résumé on file. By \"file,\" they meant the shredder."],
 medical:["The staff at {emp} asked security to walk you out and politely stop pretending to be a doctor.","{emp} got a good laugh. Then they asked you not to touch anything.","The head of the department at {emp} asked if you'd ever seen a textbook, or just a TV show."],
 legal:["The partners at {emp} laughed so hard they had to take a recess.","{emp} told you that practicing law without a degree is called a crime, and they'd rather not be witnesses.","A clerk at {emp} slid your résumé across the table and said, \"Objection. Sustained.\""],
 finance:["{emp}'s hiring panel asked you to explain compound interest, then asked you to leave.","{emp} said your résumé had fewer assets than a lemonade stand."],
 safety:["{emp} watched you try the entry test and quietly stopped timing.","The captain at {emp} told you to come back after a few more miles of running."],
 exp:["{emp} said they wanted someone with actual experience. You could hear them chuckling through the door.","The manager at {emp} asked how many years you'd done this. You said none. They said, \"Exactly.\""],
 record:["The background check at {emp} came back, and a guard stood in the doorway to make sure you left.","{emp}'s HR office read your record out loud. It took a while."],
 soft:["{emp} went with someone else.","{emp} liked you, but they liked another candidate more.","{emp} said they'd call you. They didn't.","You made it to the final round at {emp} and then they ghosted you."]};
const ADMIT_NO={
 generic:["The admissions office at {emp} read your application aloud at a staff party.","{emp} sent a rejection letter that was somehow longer than your application.","A dean at {emp} used your application as a coaster."],
 soft:["{emp} said the other applicants were just a little stronger this year.","{emp} put you on the waitlist. It was a very long waitlist.","{emp} said maybe next year."]};

const EMP_LABEL={label:"Record Label",agency:"Agency",team:"Team",raceteam:"Race Team",network:"Streaming Network",publisher:"Publisher",campaign:"Campaign",space:"Space Agency",mil_army:"Army",mil_navy:"Navy",mil_air_force:"Air Force",mil_marines:"Marines",mil_coast_guard:"Coast Guard",hotel:"Hotel",club:"Nightclub",camp:"Summer Camp",pool:"Swimming Pool",golf:"Golf Course",theater:"Movie Theater",farm:"Farm",arcade:"Arcade",vetclinic:"Animal Clinic",hospital:"Hospital",clinic:"Clinic",lawfirm:"Law Firm",court:"Court",bank:"Bank",corporate:"Corporate",tech:"Tech Company",school:"School",campus:"University",police:"Police",fire:"Fire Dept.",restaurant:"Restaurant",store:"Store",shop:"Trade Shop",freight:"Freight",media:"Media",gov:"Government",airline:"Airline",office:"Office",home:"Neighborhood",realty:"Realty",military:"Military",gym:"Gym",studio:"Studio"};

// ----- License exams: the first answer in each list is correct (shuffled when the test starts) -----
const EXAMS={"driver": {"act": "license", "title": "Driving Test", "n": 3, "need": 2, "qs": [{"q": "What should you do at a red traffic light?", "a": ["Stop completely and wait", "Slow down and roll through", "Honk and go", "Stop only if cars are coming"]}, {"q": "A school bus is stopped with its red lights flashing. You should…", "a": ["Stop and wait until it moves", "Pass it slowly", "Honk to hurry it", "Speed up to get past"]}, {"q": "What does a solid yellow light mean?", "a": ["Prepare to stop", "Speed up", "Stop and stay stopped", "Yield to nobody"]}, {"q": "What does an octagonal red sign mean?", "a": ["Stop", "Yield", "Slow down", "Do not enter"]}, {"q": "An ambulance with sirens approaches from behind. You should…", "a": ["Pull over and let it pass", "Speed up", "Ignore it", "Stop in the middle of the road"]}, {"q": "When is it safe to use your phone while driving?", "a": ["Only when parked safely", "At red lights only", "On empty roads", "Whenever it's a short text"]}, {"q": "You feel sleepy behind the wheel. What is the best choice?", "a": ["Pull over and rest", "Turn up the music", "Open the window and keep going", "Drink soda and drive faster"]}, {"q": "What does a triangular sign with a downward point mean?", "a": ["Yield", "Stop", "One way", "No parking"]}, {"q": "You are approaching a pedestrian crossing and someone is stepping onto it. You should…", "a": ["Stop and let them cross", "Honk", "Swerve around them", "Speed up to pass first"]}, {"q": "In heavy rain, you should…", "a": ["Slow down and leave more space", "Speed up to get out of it", "Use cruise control", "Follow the car ahead closely"]}, {"q": "What do you do before changing lanes?", "a": ["Signal and check your blind spot", "Just move over", "Honk twice", "Flash your high beams"]}, {"q": "Who must wear a seat belt?", "a": ["Everyone in the car", "Only the driver", "Only the front seat", "Only on highways"]}]}, "boat": {"act": "boating", "title": "Boating Test", "n": 3, "need": 2, "qs": [{"q": "Two powerboats approach head-on. What should each do?", "a": ["Both turn to the right (starboard)", "Both turn left", "Both speed up", "The faster one goes straight"]}, {"q": "Which side of the boat is 'starboard'?", "a": ["Right", "Left", "Front", "Back"]}, {"q": "What color is the navigation light on the port (left) side?", "a": ["Red", "Green", "White", "Blue"]}, {"q": "Who must carry a life jacket for each person on board?", "a": ["The boat's captain", "Only children", "Nobody on calm days", "Only the crew"]}, {"q": "A sailboat under sail meets a powerboat. Usually, who gives way?", "a": ["The powerboat", "The sailboat", "The bigger one", "Whoever honks first"]}, {"q": "What does a boat's 'wake' do near a dock?", "a": ["It can damage boats, so slow down", "Nothing", "Helps boats dock", "Only matters at night"]}, {"q": "If someone falls overboard, you should first…", "a": ["Stop and throw them a flotation device", "Keep going and call for help later", "Jump in after them with no gear", "Turn off the radio"]}, {"q": "Is it safe to drink alcohol while operating a boat?", "a": ["No, it's as dangerous as drinking and driving", "Yes, on open water", "Yes, if you're slow", "Only beer is fine"]}]}, "pilot": {"act": "pilot", "title": "Flight Test", "n": 4, "need": 3, "qs": [{"q": "What does a pilot do before every flight?", "a": ["A full pre-flight inspection", "Skip it if the plane flew yesterday", "Just check the fuel", "Wait for the passengers to check"]}, {"q": "When two aircraft approach head-on, each should…", "a": ["Turn to the right", "Turn left", "Climb", "Descend"]}, {"q": "What does ATC stand for?", "a": ["Air Traffic Control", "Altitude Takeoff Check", "Aircraft Tuning Console", "Airborne Transit Code"]}, {"q": "A plane takes off most efficiently…", "a": ["Into the wind", "With a tailwind", "Across the wind", "Wind makes no difference"]}, {"q": "What happens if a plane's airspeed gets too low?", "a": ["It can stall", "It goes faster", "It climbs", "Nothing at all"]}, {"q": "What should you do if the weather ahead looks dangerous?", "a": ["Turn back or land", "Fly straight into it", "Go faster", "Turn off the radio"]}, {"q": "Which instrument shows your height above sea level?", "a": ["Altimeter", "Airspeed indicator", "Compass", "Fuel gauge"]}, {"q": "Fuel planning should always include…", "a": ["A reserve for emergencies", "Just enough to arrive", "Only half the trip", "Whatever is in the tank"]}]}, "law": {"act": "bar", "title": "Bar Exam", "n": 5, "need": 4, "qs": [{"q": "What does 'innocent until proven guilty' mean?", "a": ["The prosecution must prove guilt", "The defendant must prove innocence", "The judge decides before trial", "Juries guess"]}, {"q": "A contract generally requires an offer, acceptance and…", "a": ["Consideration", "A notary", "Witnesses", "A lawyer"]}, {"q": "What is 'hearsay'?", "a": ["A statement made outside court offered as proof", "Any testimony from a witness", "A judge's ruling", "A lawyer's opening statement"]}, {"q": "Which standard applies in a criminal trial?", "a": ["Beyond a reasonable doubt", "Preponderance of the evidence", "Maybe", "Clear majority opinion"]}, {"q": "'Pro bono' work means…", "a": ["Done for the public good, without pay", "Done at double rate", "Done for family only", "Done without a license"]}, {"q": "What is a 'tort'?", "a": ["A civil wrong causing harm", "A type of contract", "A criminal sentence", "A courtroom rule"]}, {"q": "Attorney-client privilege protects…", "a": ["Confidential communications with your lawyer", "Your lawyer's notes from the public", "All court records", "Anything said in court"]}, {"q": "What does a 'plaintiff' do?", "a": ["Brings the lawsuit", "Defends the lawsuit", "Decides the verdict", "Records the trial"]}, {"q": "'Habeas corpus' protects against…", "a": ["Unlawful detention", "Tax fraud", "Bad contracts", "Slander"]}, {"q": "What is 'perjury'?", "a": ["Lying under oath", "Missing a court date", "Hiring a lawyer", "Appealing a verdict"]}]}};

// Culturally matched random names by country: m = male first, f = female first, l = surnames.
const NAMES={
"United States":{m:["James","Michael","Robert","David","William","Tyler","Jacob","Ethan","Mason","Logan","Caleb","Dylan","Austin","Jamal"],f:["Emily","Ashley","Jessica","Madison","Hannah","Olivia","Abigail","Brianna","Taylor","Megan","Lauren","Destiny","Kayla","Grace"],l:["Smith","Johnson","Williams","Brown","Davis","Miller","Wilson","Moore","Taylor","Anderson","Thomas","Jackson","White","Harris","Martin","Thompson"]},
"Canada":{m:["Liam","Noah","Ethan","Logan","Jacob","Owen","Mathieu","Samuel","Connor","Tyler","Nathan","Gabriel","Hunter","Jordan"],f:["Emma","Olivia","Chloe","Avery","Sophie","Ella","Charlotte","Zoe","Brooklyn","Camille","Megan","Hailey","Rachel","Jade"],l:["Tremblay","Gagnon","Roy","Bouchard","Smith","Brown","Wilson","MacDonald","Campbell","Singh","Lee","Martin","Cote","Leblanc","Fraser","Morin"]},
"United Kingdom":{m:["Oliver","George","Harry","Jack","Charlie","Alfie","Thomas","Oscar","Archie","Freddie","Callum","Rhys","Ewan","Liam"],f:["Olivia","Amelia","Isla","Ava","Poppy","Freya","Ruby","Charlotte","Grace","Evie","Megan","Eilidh","Holly","Sian"],l:["Smith","Jones","Taylor","Brown","Williams","Wilson","Evans","Thomas","Roberts","Walker","Wright","Robinson","Thompson","Hughes","Edwards","Campbell"]},
"Ireland":{m:["Conor","Sean","Cian","Oisin","Darragh","Liam","Jack","Patrick","Eoin","Niall","Fionn","Cillian","Brendan","Declan"],f:["Aoife","Niamh","Saoirse","Ciara","Siobhan","Orla","Emma","Grace","Roisin","Aisling","Caoimhe","Clodagh","Maeve","Sinead"],l:["Murphy","Kelly","O'Sullivan","Walsh","Smith","O'Brien","Byrne","Ryan","O'Connor","Doyle","McCarthy","Gallagher","Doherty","Kennedy","Lynch","Brennan"]},
"Australia":{m:["Oliver","Jack","William","Noah","Lachlan","Mitchell","Hamish","Riley","Cooper","Jackson","Flynn","Jai","Angus","Harrison"],f:["Charlotte","Olivia","Mia","Isla","Matilda","Ruby","Chloe","Ella","Sienna","Harper","Imogen","Tahlia","Zara","Lily"],l:["Smith","Jones","Williams","Brown","Wilson","Taylor","Nguyen","Anderson","Thompson","Walker","Kelly","Ryan","Murray","Campbell","Stewart","Clarke"]},
"New Zealand":{m:["Oliver","Jack","Noah","Hunter","Mason","Tane","Rawiri","Aroha","Caleb","Finn","Riley","Kai","Ryan","Liam"],f:["Charlotte","Olivia","Isla","Amelia","Mia","Ruby","Maia","Aroha","Hana","Ella","Zoe","Piper","Tessa","Rose"],l:["Smith","Williams","Brown","Wilson","Taylor","Walker","Ngata","Tamati","Campbell","Anderson","Thompson","Stewart","Henare","Parata","Moore","Kelly"]},
"Germany":{m:["Lukas","Leon","Finn","Jonas","Felix","Maximilian","Paul","Elias","Noah","Tim","Jan","Moritz","Niklas","Fabian"],f:["Emma","Hannah","Mia","Sophia","Lena","Anna","Marie","Lea","Johanna","Clara","Laura","Greta","Nele","Katharina"],l:["Müller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Schulz","Hoffmann","Koch","Richter","Klein","Wolf","Neumann","Schwarz"]},
"France":{m:["Louis","Gabriel","Lucas","Hugo","Jules","Arthur","Nathan","Théo","Léo","Maxime","Antoine","Baptiste","Mathis","Raphaël"],f:["Emma","Jade","Louise","Chloé","Camille","Léa","Manon","Inès","Zoé","Lola","Margaux","Océane","Clémence","Juliette"],l:["Martin","Bernard","Dubois","Thomas","Robert","Richard","Petit","Durand","Leroy","Moreau","Simon","Laurent","Lefebvre","Michel","Garcia","Roux"]},
"Spain":{m:["Hugo","Martín","Pablo","Alejandro","Daniel","Adrián","Álvaro","Javier","Sergio","Diego","Carlos","Iván","Mateo","Raúl"],f:["Lucía","Sofía","Martina","Paula","Julia","Carmen","Valeria","Alba","Marta","Irene","Laura","Elena","Noelia","Pilar"],l:["García","Fernández","González","Rodríguez","López","Martínez","Sánchez","Pérez","Gómez","Martín","Jiménez","Ruiz","Hernández","Díaz","Moreno","Álvarez"]},
"Italy":{m:["Leonardo","Francesco","Alessandro","Lorenzo","Mattia","Andrea","Gabriele","Riccardo","Tommaso","Matteo","Davide","Giovanni","Luca","Marco"],f:["Sofia","Giulia","Aurora","Alice","Ginevra","Emma","Giorgia","Beatrice","Chiara","Martina","Francesca","Elena","Sara","Valentina"],l:["Rossi","Russo","Ferrari","Esposito","Bianchi","Romano","Colombo","Ricci","Marino","Greco","Bruno","Gallo","Conti","De Luca","Mancini","Costa"]},
"Netherlands":{m:["Daan","Sem","Lucas","Milan","Bram","Jesse","Thijs","Luuk","Finn","Lars","Sven","Ruben","Tim","Joost"],f:["Emma","Julia","Sophie","Tess","Anna","Lotte","Fleur","Sanne","Eva","Noor","Femke","Iris","Lieke","Maud"],l:["de Jong","Jansen","de Vries","van den Berg","van Dijk","Bakker","Janssen","Visser","Smit","Meijer","de Boer","Mulder","de Groot","Bos","Vos","Peters"]},
"Sweden":{m:["Lucas","Liam","Oscar","William","Elias","Hugo","Noah","Axel","Erik","Filip","Gustav","Nils","Anders","Viktor"],f:["Alice","Maja","Elsa","Astrid","Wilma","Ella","Saga","Linnea","Freja","Ebba","Klara","Ida","Sofia","Emma"],l:["Andersson","Johansson","Karlsson","Nilsson","Eriksson","Larsson","Olsson","Persson","Svensson","Gustafsson","Pettersson","Jonsson","Lindberg","Berg","Lindqvist","Holm"]},
"Norway":{m:["Jakob","Emil","Noah","Oliver","Lucas","Filip","Magnus","Henrik","Sander","Kristian","Ola","Sindre","Tobias","Andreas"],f:["Nora","Emma","Sofie","Ingrid","Ella","Maja","Frida","Thea","Ida","Astrid","Hedda","Sigrid","Mia","Kari"],l:["Hansen","Johansen","Olsen","Larsen","Andersen","Pedersen","Nilsen","Kristiansen","Jensen","Karlsen","Johnsen","Pettersen","Eriksen","Berg","Haugen","Hagen"]},
"Mexico":{m:["Santiago","Mateo","Sebastián","Leonardo","Diego","Emiliano","Miguel","Alejandro","Carlos","Luis","Jorge","Fernando","Ricardo","Javier"],f:["Sofía","Valentina","Regina","Camila","María","Ximena","Fernanda","Guadalupe","Daniela","Renata","Paola","Carmen","Alejandra","Lupita"],l:["Hernández","García","Martínez","López","González","Rodríguez","Pérez","Sánchez","Ramírez","Flores","Gómez","Cruz","Morales","Reyes","Torres","Ortiz"]},
"Brazil":{m:["Miguel","Arthur","Heitor","Gabriel","Davi","Lucas","Pedro","Matheus","Rafael","Bruno","Thiago","Felipe","Gustavo","João"],f:["Helena","Alice","Laura","Maria","Valentina","Sofia","Isabela","Beatriz","Larissa","Luiza","Camila","Júlia","Mariana","Fernanda"],l:["Silva","Santos","Oliveira","Souza","Rodrigues","Ferreira","Alves","Pereira","Lima","Gomes","Costa","Ribeiro","Martins","Carvalho","Almeida","Barbosa"]},
"Argentina":{m:["Santiago","Mateo","Benjamín","Thiago","Joaquín","Lautaro","Facundo","Nicolás","Franco","Tomás","Agustín","Lucas","Matías","Bruno"],f:["Sofía","Martina","Valentina","Emma","Catalina","Lucía","Camila","Julieta","Abril","Florencia","Mía","Agustina","Milagros","Delfina"],l:["González","Rodríguez","Gómez","Fernández","López","Díaz","Martínez","Pérez","Romero","Sánchez","Álvarez","Torres","Ruiz","Ramírez","Acosta","Benítez"]},
"Japan":{m:["Haruto","Sota","Yuto","Ren","Riku","Hayato","Kaito","Daiki","Takumi","Kenji","Hiroshi","Shota","Yuki","Naoki"],f:["Yui","Hina","Sakura","Aoi","Mio","Rin","Haruka","Yuna","Mei","Akari","Miyu","Emi","Nanami","Kaori"],l:["Sato","Suzuki","Takahashi","Tanaka","Watanabe","Ito","Yamamoto","Nakamura","Kobayashi","Kato","Yoshida","Yamada","Sasaki","Matsumoto","Inoue","Kimura"]},
"South Korea":{m:["Min-jun","Seo-jun","Ji-ho","Joon-woo","Hyun-woo","Do-yoon","Ji-hoon","Sung-min","Tae-yang","Jae-won","Dong-hyun","Woo-jin","Seung-ho","Hyun-jin"],f:["Seo-yeon","Ji-woo","Ha-eun","Soo-ah","Ji-yoon","Min-seo","Chae-won","Yu-na","Da-eun","Eun-ji","Hye-jin","So-yeon","Ye-jin","Hana"],l:["Kim","Lee","Park","Choi","Jung","Kang","Cho","Yoon","Jang","Lim","Han","Oh","Seo","Shin","Kwon","Hwang"]},
"China":{m:["Wei","Jun","Hao","Ming","Jian","Lei","Yang","Tao","Chen","Bo","Kai","Long","Feng","Zhi"],f:["Mei","Lan","Xiu","Yan","Li","Jing","Hua","Fang","Ying","Na","Xin","Yu","Qing","Ling"],l:["Wang","Li","Zhang","Liu","Chen","Yang","Huang","Zhao","Wu","Zhou","Xu","Sun","Ma","Zhu","Hu","Guo"]},
"India":{m:["Aarav","Vihaan","Arjun","Aditya","Rohan","Ishaan","Karan","Rahul","Vikram","Siddharth","Amit","Raj","Nikhil","Pranav"],f:["Aadhya","Ananya","Diya","Priya","Isha","Kavya","Neha","Pooja","Riya","Saanvi","Meera","Anjali","Sneha","Divya"],l:["Sharma","Patel","Singh","Kumar","Gupta","Reddy","Iyer","Nair","Mehta","Joshi","Verma","Kapoor","Desai","Chopra","Rao","Bose"]},
"Singapore":{m:["Wei Jie","Jun Hao","Ethan","Ryan","Darren","Zhi Wei","Aiden","Hafiz","Arjun","Kai Xiang","Marcus","Jia Hao","Farhan","Daniel"],f:["Hui Min","Mei Ling","Sarah","Rachel","Nur","Priya","Jia Yi","Xin Yi","Chloe","Aisyah","Wen Hui","Grace","Siti","Ainsley"],l:["Tan","Lim","Lee","Ng","Ong","Wong","Goh","Chua","Chan","Koh","Teo","Ho","Rahman","Singh","Kumar","Abdullah"]},
"United Arab Emirates":{m:["Mohammed","Ahmed","Khalid","Omar","Hamdan","Saeed","Rashid","Sultan","Yousef","Zayed","Hassan","Ali","Faisal","Majid"],f:["Fatima","Mariam","Aisha","Noura","Maitha","Shamma","Latifa","Salama","Khawla","Hessa","Amna","Layla","Reem","Sara"],l:["Al Maktoum","Al Nahyan","Al Mansoori","Al Falasi","Al Hashimi","Al Suwaidi","Al Ketbi","Al Marzouqi","Al Shamsi","Al Nuaimi","Khan","Hussain","Rahman","Haddad","Nasser","Saleh"]},
"South Africa":{m:["Thabo","Sipho","Liam","Jaco","Pieter","Bongani","Johan","Lungile","Mandla","Ethan","Ruan","Kagiso","Siya","Willem"],f:["Naledi","Thandi","Lerato","Zanele","Ayanda","Chloe","Annelie","Lindiwe","Nomsa","Kayla","Marissa","Palesa","Sanele","Elsa"],l:["Nkosi","Dlamini","Naidoo","Botha","van der Merwe","Pretorius","Khumalo","Mokoena","Smith","Venter","du Plessis","Pillay","Zulu","Molefe","Naicker","Coetzee"]},
"Nigeria":{m:["Chinedu","Emeka","Tunde","Ayodele","Ifeanyi","Obinna","Segun","Kelechi","Femi","Ibrahim","Musa","Chidi","Babatunde","Uche"],f:["Chioma","Ngozi","Amara","Folake","Funmi","Ada","Aisha","Zainab","Adaeze","Yetunde","Blessing","Ifeoma","Temitope","Halima"],l:["Okafor","Adeyemi","Balogun","Okonkwo","Eze","Abubakar","Ibrahim","Adebayo","Nwosu","Ogunleye","Obi","Bello","Musa","Chukwu","Afolabi","Olawale"]},
"Egypt":{m:["Mohamed","Ahmed","Mahmoud","Omar","Youssef","Karim","Hassan","Mostafa","Ali","Tarek","Khaled","Ibrahim","Amr","Hossam"],f:["Fatma","Nour","Mariam","Salma","Hana","Yasmin","Aya","Mona","Dina","Laila","Rania","Heba","Farida","Nadia"],l:["Hassan","Mohamed","Ali","Ibrahim","Mahmoud","Salem","Farouk","Nasser","Abdel Rahman","El Sayed","Fahmy","Mansour","Saleh","Gamal","Khalil","Zaki"]},
"Kenya":{m:["Brian","Kevin","Otieno","Kamau","Mwangi","Juma","Omondi","Wanjiru","Kipchoge","Baraka","Daniel","Samuel","Joseph","Peter"],f:["Wanjiku","Achieng","Akinyi","Njeri","Amina","Faith","Mercy","Grace","Wambui","Zawadi","Naomi","Joy","Esther","Halima"],l:["Kamau","Otieno","Mwangi","Odhiambo","Kipchoge","Njoroge","Wanjala","Kiprop","Mutua","Ochieng","Kariuki","Omondi","Mohamed","Chebet","Maina","Waweru"]}
};
