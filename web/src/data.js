// ---------- World data (tables the engine reads) ----------
const MALE=["Aaron","Adrian","Ali","Andre","Ben","Caleb","Carlos","Dante","David","Diego","Eli","Elias","Ethan","Felix","Gabriel","Hassan","Henry","Hugo","Isaac","Jack","James","Jamal","Jonah","Jun","Kai","Kenji","Leo","Liam","Lucas","Marco","Mateo","Max","Miles","Milo","Nate","Noah","Omar","Oscar","Owen","Rafael","Ravi","Rory","Sam","Santiago","Theo","Tomas","Victor","Wes","Xavier","Zane"];
const FEMALE=["Abby","Aisha","Alma","Amara","Ana","Bea","Chloe","Clara","Dana","Daria","Elena","Ella","Emma","Eva","Fatima","Gemma","Grace","Hana","Ivy","Jade","Julia","June","Kira","Layla","Lena","Lila","Lucia","Maya","Mei","Mia","Nadia","Nina","Nora","Olive","Paige","Priya","Quinn","Rosa","Ruby","Sara","Selin","Sofia","Tess","Uma","Vera","Wren","Yara","Yuki","Zara","Zoe"];
const LAST=["Abbott","Alvarez","Ashby","Bauer","Bell","Brennan","Castillo","Chen","Cole","Dalton","Diaz","Ellison","Ferreira","Fischer","Flores","Garner","Grant","Hale","Hayes","Ito","Jensen","Kapoor","Kim","Larsen","Lowe","Marsh","Mendez","Moreau","Nakamura","Novak","Okafor","Ortiz","Park","Patel","Quinlan","Reyes","Rossi","Santos","Shaw","Silva","Sloane","Tanaka","Torres","Vance","Walsh","Webb","Whitlock","Yilmaz","Young","Zhou"];
const CITIES=["Juniper Bay","Port Cassel","Brightwater","Ashford Hollow","New Harlow","Silvermere","Kestrel Point","Oakhaven","Lumen City","Fairhaven Heights","Stonebridge","Westmarch","Marigold Springs","Halcyon","Redfern","Willowmere","Copperton","North Elsby"];
const MAJORS=["Business","Computer Science","Nursing","Education","Fine Arts","Engineering","Biology","Journalism","Law & Policy"];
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

const TRIPS={
 beach:{name:"Beach getaway",cost:1500,mood:10,stress:20,text:"You spent a week on the beach doing absolutely nothing."},
 city:{name:"City break",cost:2500,mood:8,stress:15,learn:2,text:"You explored museums and side streets in a big city."},
 backpack:{name:"Backpacking trip",cost:3000,mood:12,stress:20,charm:2,risk:.06,text:"You backpacked across the countryside with nothing but a map."},
 ski:{name:"Ski trip",cost:4000,mood:10,stress:20,fitness:3,risk:.08,text:"You hit the slopes for a week."},
 cruise:{name:"Luxury cruise",cost:12000,mood:15,stress:35,text:"You sailed in luxury, eating far too many desserts."}};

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
 {id:"cartheft",charge:"car theft",name:"Steal a car",minAge:16,take:[2000,18000],catch:.4,years:[2,5],verbs:["steal a parked car","hotwire a convertible"]},
 {id:"scam",charge:"fraud",name:"Run a scam",minAge:18,take:[1000,40000],catch:.3,years:[2,6],smartsHelps:true,verbs:["run a phone scam","sell fake investment shares"]},
 {id:"bank",charge:"bank robbery",name:"Rob a bank",minAge:18,take:[20000,300000],catch:.65,years:[8,20],verbs:["rob a bank"]}];

const PETS={dog:{life:[10,15],cost:400},cat:{life:[12,18],cost:250},rabbit:{life:[7,11],cost:120},parrot:{life:[20,40],cost:600},hamster:{life:[2,3],cost:40}};
