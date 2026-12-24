"""Child and teen reaction prompts whose choices shape personality traits (calm, temper, bravery, kindness, honesty)
and leave memories that echo later in life. Also adult echo events. Nothing here arrests the player."""
import json,os
D=os.path.join(os.path.dirname(__file__),"..","content")
def fx(mood=0,health=0,smarts=0,charm=0,energy=0,money=0,rel=None,stress=0,karma=0,grades=0,perf=0,tr=None,mem=None,friend=False):
    st={k:v for k,v in dict(mood=mood,health=health,smarts=smarts,charm=charm,energy=energy).items() if v}
    o={}
    if st:o["stats"]=st
    if money:o["money"]=money
    if rel:o["relationship"]=rel
    if stress:o["stress"]=stress
    if karma:o["karma"]=karma
    if grades:o["grades"]=grades
    if perf:o["performance"]=perf
    if tr:o["traits"]=tr
    if mem:o["mem"]=mem
    if friend:o["addFriend"]=True
    return o
def C(text,result,e=None,chance=None,fres=None,fe=None):
    d={"text":text,"result":result,"effects":e or {}}
    if chance is not None:d["chance"]=chance;d["failResult"]=fres;d["failEffects"]=fe or {}
    return d
def P(i,text,a,b,title,cat,choices,req=None,cd=6,once=False,w=None):
    d={"id":i,"text":text,"minAge":a,"maxAge":b,"cooldown":cd,"choices":choices,"title":title,"cat":cat}
    if req:d["requires"]=req
    if once:d["once"]=True
    if w:d["weight"]=w
    return d
def T(i,text,a,b,title,cat,e=None,req=None,w=None,cd=None):
    d={"id":i,"text":text,"minAge":a,"maxAge":b,"effects":e or {},"title":title,"cat":cat}
    if req:d["requires"]=req
    if w:d["weight"]=w
    if cd:d["cooldown"]=cd
    return d
SCH={"inSchool":True}
child=[
P("c_shots","The doctor says it's time for your shots. The nurse walks in holding a tiny needle.",2,5,"Shots Today","Health",[
 C("Stay calm and squeeze your parent's hand","You squeezed tight, took a deep breath and barely flinched. The nurse gave you a sticker.",fx(mood=3,rel={"parents":2},tr={"calm":6,"bravery":5})),
 C("Cry loudly","You wailed the whole time. It was over in a second.",fx(mood=-3,tr={"calm":-3,"bravery":-2})),
 C("Throw a full tantrum","You screamed, kicked and wrestled the whole waiting room. It took three adults to hold you.",fx(mood=-4,rel={"parents":-1},tr={"temper":5,"calm":-5},mem="needle_fit")),
 C("Bite the doctor","You bit the doctor right on the arm! Your parents were mortified and the nurse had to get an extra bandage.",fx(mood=-3,rel={"parents":-3},karma=-2,tr={"temper":8,"calm":-6,"kindness":-4},mem="bit_doctor")),
 C("Hide under the chair","You wouldn't come out until the doctor promised a lollipop.",fx(mood=-2,tr={"bravery":-5},mem="needle_fit"))],once=True,cd=99),
P("c_booster","It's school shot day. The line is long and the kid in front of you is already crying.",5,8,"Booster Shot","Health",[
 C("Go first and get it over with","You walked right up. The nurse called you a champ.",fx(mood=4,tr={"bravery":6,"calm":3}),),
 C("Stay calm and breathe","You breathed slowly while it happened. It barely hurt.",fx(mood=2,tr={"calm":6})),
 C("Refuse and run","You bolted down the hall. A teacher caught you by the backpack.",fx(mood=-4,tr={"bravery":-5,"temper":2})),
 C("Faint dramatically","You flopped to the floor. Everyone gasped. You were fine in a minute.",fx(mood=-2,tr={"bravery":-3,"calm":-3}))],req=SCH,once=True,cd=99),
P("c_dentist_kid","It's time for your dental checkup. The dentist smiles and asks you to open wide.",3,10,"Open Wide","Health",[
 C("Open wide like a pro","You opened wide and counted the ceiling lights. No cavities!",fx(mood=3,health=1,tr={"calm":4,"bravery":2})),
 C("Clamp your mouth shut","You refused to open for ten minutes. The dentist gave up and told your parent to try again.",fx(mood=-2,tr={"temper":3,"calm":-2})),
 C("Cry the whole time","You cried through the whole checkup, but you finished it.",fx(mood=-2,health=1,tr={"calm":-3})),
 C("Bite down on the tools","Crunch! The dentist yelped and your parent apologized three times.",fx(mood=-3,rel={"parents":-2},tr={"temper":5,"kindness":-3},mem="bit_doctor"))],cd=4),
P("c_first_day","It's your first day of school. Your parent waves goodbye at the classroom door.",4,6,"First Day","School",[
 C("March in bravely","You waved and walked right in. Your parent teared up.",fx(mood=4,tr={"bravery":6,"calm":2})),
 C("Cling and cry","You held onto your parent's leg until the teacher gently pried you off.",fx(mood=-4,tr={"bravery":-4,"calm":-2})),
 C("Hide in the cubby","You hid in the cubby until snack time.",fx(mood=-2,tr={"bravery":-5})),
 C("Make a friend right away","You plopped next to another kid and started sharing crayons.",fx(mood=6,charm=1,tr={"kindness":3,"bravery":3},friend=True))],req=SCH,once=True,cd=99),
P("c_sibling_toy","Your {sibling} grabbed your favorite toy and won't give it back.",3,10,"Toy Tug-of-War","Family",[
 C("Share it","You let them play and got a turn later.",fx(mood=2,rel={"sibling":3},tr={"kindness":5,"calm":2})),
 C("Grab it back","You yanked it back and they cried.",fx(mood=-1,rel={"sibling":-2},tr={"temper":3,"kindness":-2})),
 C("Hit your sibling","You smacked them and got a time-out.",fx(mood=-4,rel={"sibling":-4,"parents":-2},karma=-1,tr={"temper":6,"kindness":-5,"calm":-3})),
 C("Tell a parent","You called a parent and they sorted it out.",fx(mood=1,tr={"calm":3}))]),
P("c_vase_lie","You knocked over something fragile and it shattered. Your parent walks in and asks what happened.",4,11,"Who Did This?","Family",[
 C("Confess right away","You said it was you. Your parent was upset, but proud you told the truth.",fx(mood=-1,karma=2,rel={"parents":2},tr={"honesty":6,"bravery":3})),
 C("Lie and say it fell by itself","Your parent gave you a long look. You got away with it, mostly.",fx(mood=1,karma=-2,tr={"honesty":-5}),chance=0.5,fres="Your parent saw through it and you lost your dessert.",fe=fx(mood=-4,karma=-3,rel={"parents":-2},tr={"honesty":-6})),
 C("Blame someone else","You pointed at your sibling or pet. Everyone knew it wasn't them.",fx(mood=-4,karma=-4,rel={"parents":-3},tr={"honesty":-7,"kindness":-4}))]),
P("c_candy","You're in the checkout line and a row of candy sits right at your eye level.",4,10,"Candy Aisle","Family",[
 C("Ask nicely","You asked politely and got a small treat.",fx(mood=4,tr={"calm":3,"honesty":2})),
 C("Throw a fit until they buy it","You screamed in the middle of the store. Everyone stared.",fx(mood=-2,rel={"parents":-2},tr={"temper":5,"calm":-4})),
 C("Sneak one into your pocket","You hid a candy in your pocket. Your conscience hurt more than your stomach.",fx(mood=-1,karma=-3,tr={"honesty":-5}),chance=0.4,fres="Your parent found it and marched you back to apologize.",fe=fx(mood=-5,karma=-1,rel={"parents":-2},tr={"honesty":-3,"bravery":2})),
 C("Say no thanks","You turned away from the candy. Your parent was impressed.",fx(mood=1,tr={"calm":4,"honesty":2}))]),
P("c_monster","It's bedtime and something looks scary in the shadows of your room.",3,7,"Monster in the Closet","Family",[
 C("Call for your parent","You called out and your parent came to check. All clear.",fx(mood=1,rel={"parents":2})),
 C("Be brave and look","You climbed out of bed and checked the closet. Just clothes.",fx(mood=3,tr={"bravery":6,"calm":2})),
 C("Hide under the blanket","You hid under the blanket until morning.",fx(mood=-2,energy=-6,tr={"bravery":-4})),
 C("Scream","You screamed until the whole house came running.",fx(mood=-2,tr={"calm":-3,"bravery":-2}))]),
P("c_read_aloud","Your teacher picks you to read out loud to the whole class.",6,12,"Read Aloud","School",[
 C("Read confidently","You read the whole page without a mistake.",fx(mood=5,smarts=1,grades=1,tr={"bravery":5,"calm":2})),
 C("Freeze up","You froze and your face went red. The teacher moved on kindly.",fx(mood=-4,tr={"bravery":-4,"calm":-2})),
 C("Refuse","You shook your head and stared at the floor.",fx(mood=-3,grades=-1,tr={"bravery":-3,"temper":2})),
 C("Turn it into a joke","You read it in a silly voice and the class roared.",fx(mood=4,charm=2,tr={"bravery":3,"calm":-1}))],req=SCH),
P("c_copy_friend","Your friend leans over during a test and whispers, 'Can I copy yours?'",8,12,"Copy Request","School",[
 C("Say no","You covered your paper. Your friend was annoyed but got over it.",fx(mood=-1,karma=2,tr={"honesty":5,"bravery":3,"kindness":-1})),
 C("Let them copy","You let them copy. The teacher didn't notice, but you felt weird.",fx(mood=-1,karma=-2,tr={"honesty":-5,"kindness":2})),
 C("Copy their answers instead","You peeked at their paper. It turned out they were wrong.",fx(mood=-3,grades=-2,karma=-3,tr={"honesty":-6})),
 C("Tell the teacher","You told the teacher. Your friend wasn't happy with you.",fx(mood=-2,karma=3,tr={"honesty":6,"kindness":-3,"bravery":3}))],req=SCH),
P("c_lost_store","You turned around in the store and your parent is nowhere to be seen.",3,8,"Lost!","Family",[
 C("Stay put and wait","You stayed exactly where you were. Your parent found you in a minute.",fx(mood=1,tr={"calm":6,"bravery":2})),
 C("Scream for your parent","You screamed their name until they came running.",fx(mood=-3,tr={"calm":-4})),
 C("Ask a cashier for help","You walked up to a cashier and asked for help. They called your parent over the speaker.",fx(mood=3,tr={"bravery":5,"calm":3})),
 C("Wander off to find them","You wandered through three aisles. Your parent found you eating a free sample.",fx(mood=-1,tr={"calm":-2,"bravery":1}))],cd=10),
P("c_haircut_kid","It's time for a haircut. The barber lifts the scissors and you start to wiggle.",3,8,"Haircut Day","Family",[
 C("Sit perfectly still","You sat still the whole time and got a lollipop.",fx(mood=3,charm=1,tr={"calm":5})),
 C("Throw a tantrum","You kicked and screamed. The haircut ended up crooked.",fx(mood=-3,charm=-1,rel={"parents":-1},tr={"temper":4,"calm":-4})),
 C("Hide behind the chair","You hid behind the chair until the barber coaxed you out.",fx(mood=-2,tr={"bravery":-3}))]),
P("c_new_neighbor","A new kid moves in next door and is standing in the yard watching you play.",4,10,"New Kid Next Door","Friends",[
 C("Wave hello","You waved and they waved back. You played all afternoon.",fx(mood=6,charm=1,tr={"kindness":4,"bravery":3},friend=True)),
 C("Invite them to play","You asked them to join your game and they loved it.",fx(mood=7,charm=2,tr={"kindness":6,"bravery":3},friend=True)),
 C("Hide behind your parent","You hid and peeked out. They went inside.",fx(mood=-2,tr={"bravery":-4})),
 C("Ignore them","You pretended not to see them.",fx(mood=0,tr={"kindness":-3}))],cd=12),
P("c_teacher_scold","Your teacher scolds you in front of the class for something you did.",6,12,"Scolded","School",[
 C("Say sorry","You apologized and the teacher softened.",fx(mood=-1,grades=1,tr={"calm":4,"honesty":3})),
 C("Talk back","You argued with the teacher and got sent to the hallway.",fx(mood=-3,grades=-1,rel={"parents":-1},tr={"temper":6,"calm":-4,"bravery":2})),
 C("Cry quietly","You cried at your desk. A classmate passed you a tissue.",fx(mood=-3,tr={"calm":-2,"bravery":-2})),
 C("Blame a classmate","You pointed at someone else. The teacher wasn't fooled.",fx(mood=-4,karma=-3,tr={"honesty":-6,"kindness":-4}))],req=SCH),
P("c_playground_fall","You tripped and scraped your knee on the playground. Everyone is looking.",4,10,"Playground Fall","Health",[
 C("Shake it off","You hopped back up and kept playing.",fx(mood=3,health=-1,tr={"bravery":5,"calm":3})),
 C("Burst into tears","You cried until a teacher came with a bandage.",fx(mood=-3,health=-1,tr={"calm":-3})),
 C("Blame the swing","You kicked the swing set and yelled at it.",fx(mood=-2,health=-1,tr={"temper":4})),
 C("Ask for help","You walked up to a grown-up and asked for a bandage.",fx(mood=1,health=-1,tr={"calm":3,"bravery":2}))]),
P("c_veggies","Your parent put a pile of broccoli on your plate and says you can't leave the table until it's gone.",3,8,"Broccoli Standoff","Family",[
 C("Eat it quickly","You held your nose and ate it. Not as bad as expected.",fx(health=1,mood=-1,tr={"calm":3})),
 C("Refuse and cross your arms","You sat there for an hour. The broccoli won.",fx(mood=-3,tr={"temper":3,"calm":-1})),
 C("Hide it in your napkin","You wrapped it up and pocketed it. Your parent found it in the wash.",fx(mood=-1,karma=-1,tr={"honesty":-4})),
 C("Make a deal","You negotiated: two bites for dessert. Deal.",fx(mood=2,smarts=1,tr={"calm":2}))]),
P("c_high_swing","Some bigger kids dare you to jump off the highest part of the playground.",7,12,"The Dare","Friends",[
 C("Jump!","You jumped and landed like a cat. The big kids cheered.",fx(mood=7,charm=1,tr={"bravery":6}),chance=0.7,fres="You jumped and landed hard. A scraped palm and a bruised pride.",fe=fx(mood=-3,health=-4,tr={"bravery":2})),
 C("Say no and walk away","You said no. Some kids laughed, but you felt fine.",fx(mood=0,tr={"calm":4,"bravery":1})),
 C("Climb down carefully","You climbed down and showed them the slide instead.",fx(mood=2,tr={"calm":3}))]),
P("c_teased_kid","You see a classmate being teased by a group of kids.",6,12,"Teasing","School",[
 C("Stand up for them","You told the kids to stop. The classmate looked at you like a hero.",fx(mood=5,karma=4,tr={"kindness":7,"bravery":6},friend=True)),
 C("Go get a teacher","You got a teacher and the teasing stopped.",fx(mood=3,karma=3,tr={"kindness":4,"calm":3})),
 C("Join in","You laughed along with the others and felt awful later.",fx(mood=-3,karma=-4,tr={"kindness":-7})),
 C("Look away","You kept walking and pretended not to notice.",fx(mood=-2,karma=-1,tr={"bravery":-2,"kindness":-2}))],req=SCH),
P("c_found_toy","You find a toy on the playground. Someone clearly lost it.",4,9,"Lost Toy","Life",[
 C("Take it to a teacher","You turned it in. Someone's tearful face lit up that afternoon.",fx(mood=4,karma=3,tr={"honesty":5,"kindness":4})),
 C("Keep it","It's yours now. Sort of.",fx(mood=2,karma=-2,tr={"honesty":-4})),
 C("Ask around to find the owner","You asked a bunch of kids until you found who it belonged to.",fx(mood=5,karma=4,tr={"honesty":4,"kindness":5,"bravery":2}))]),
P("c_parent_mood","Your parent had a rough day and is in a really bad mood.",4,10,"Grumpy Parent","Family",[
 C("Give them a hug","You hugged them and they softened.",fx(mood=3,rel={"parents":4},tr={"kindness":6,"calm":2})),
 C("Stay out of the way","You played quietly in your room.",fx(mood=0,tr={"calm":3})),
 C("Act out for attention","You got louder and louder until they snapped.",fx(mood=-3,rel={"parents":-3},tr={"temper":4,"kindness":-3}))]),
P("c_bad_gift","Your relative gives you a birthday present that is not at all what you wanted.",5,11,"Bad Gift","Family",[
 C("Say thank you warmly","You smiled and said thank you. Your relative beamed.",fx(mood=1,karma=2,tr={"kindness":5,"honesty":-2})),
 C("Say honestly that you don't like it","You said it wasn't your favorite. Everyone went quiet.",fx(mood=-2,rel={"parents":-1},tr={"honesty":6,"kindness":-4})),
 C("Pout in silence","You stared at the floor. Your parent pulled you aside later.",fx(mood=-3,tr={"temper":2,"kindness":-3}))]),
P("c_lose_game","You lost a game to your friend by one point.",6,12,"Sore Loser?","Friends",[
 C("Be a good sport","You shook hands and asked for a rematch.",fx(mood=3,charm=1,tr={"calm":5,"kindness":3})),
 C("Flip the board","You flipped the game over. Pieces flew everywhere.",fx(mood=-4,charm=-1,rel={"parents":-1},tr={"temper":7,"calm":-5,"kindness":-3})),
 C("Cry","You cried a little. Your friend patted your back.",fx(mood=-2,tr={"calm":-2})),
 C("Accuse them of cheating","You said they cheated. They hadn't.",fx(mood=-3,karma=-2,tr={"honesty":-4,"temper":3}))]),
]
teen=[
P("t_group_project","Your group project is due tomorrow and one teammate hasn't done anything.",13,18,"Group Project","School",[
 C("Do their part yourself","You stayed up late and finished it all. You got a good grade.",fx(mood=-1,energy=-12,grades=2,tr={"kindness":3,"calm":-1})),
 C("Call them out","You told them off. They finally started working.",fx(mood=-1,grades=1,tr={"temper":2,"bravery":3})),
 C("Tell the teacher","You told the teacher. The teammate got a lower grade.",fx(mood=0,karma=0,tr={"honesty":3,"kindness":-2})),
 C("Let it slide","You turned in your half and left the rest.",fx(mood=-2,grades=-2,tr={"bravery":-2}))],req=SCH),
P("t_scary_movie","Friends dare you to watch a really scary movie at a sleepover.",13,17,"Scary Movie","Friends",[
 C("Watch the whole thing","You watched it all and barely jumped. Barely.",fx(mood=5,energy=-5,tr={"bravery":5})),
 C("Watch through your fingers","You covered your eyes for half of it. Everyone laughed.",fx(mood=2,tr={"bravery":-1})),
 C("Pretend you're sick","You went to the bathroom for the scary part.",fx(mood=-2,tr={"bravery":-4,"honesty":-3}))]),
P("t_window","A ball you kicked shattered your neighbor's window.",13,17,"Broken Window","Neighbors",[
 C("Knock and apologize","You knocked and told them it was you. They were kind about it.",fx(mood=-2,money=-30,karma=3,tr={"honesty":6,"bravery":4})),
 C("Run away","You ran home and hoped no one saw.",fx(mood=-3,karma=-4,tr={"honesty":-6,"bravery":-3})),
 C("Blame someone else","You told your friends it was another kid. It got back to them.",fx(mood=-5,karma=-4,rel={"friend":-3},tr={"honesty":-7,"kindness":-4}))]),
P("t_curfew_fight","You and your parent are arguing about a curfew and voices are rising.",13,17,"Curfew Fight","Family",[
 C("Stay calm and explain","You calmly made your case. They agreed to a later curfew.",fx(mood=3,rel={"parents":3},tr={"calm":6})),
 C("Yell back","You yelled and stormed off to your room.",fx(mood=-4,rel={"parents":-4},tr={"temper":6,"calm":-5})),
 C("Slam the door","The whole house shook. Nothing got solved.",fx(mood=-3,rel={"parents":-3},tr={"temper":5})),
 C("Give in quietly","You gave in and went to your room.",fx(mood=-2,tr={"bravery":-2}))],cd=6),
P("t_friend_secret","A friend tells you a big secret, and another friend asks what's going on.",13,18,"Secret Keeper","Friends",[
 C("Keep it to yourself","You said nothing. Your friend trusted you even more after.",fx(mood=2,rel={"friend":4},tr={"honesty":3,"kindness":3})),
 C("Spill it","You blurted it out and it spread through the school.",fx(mood=-4,rel={"friend":-8},karma=-3,tr={"honesty":-4,"kindness":-6})),
 C("Say you can't talk about it","You said it wasn't yours to share.",fx(mood=1,rel={"friend":3},tr={"honesty":4,"bravery":2}))]),
P("t_speech","You have to give a speech in front of the whole school assembly.",14,18,"Assembly Speech","School",[
 C("Own the stage","You grinned and delivered it. People clapped.",fx(mood=7,charm=2,tr={"bravery":6,"calm":3})),
 C("Read straight off the paper","You didn't look up once, but you finished it.",fx(mood=1,tr={"calm":1})),
 C("Fake a stomachache","You avoided it by visiting the nurse.",fx(mood=-3,tr={"bravery":-5,"honesty":-3}))],req=SCH),
]
adult=[
T("a_calm_head","Your calm approach defused a tense meeting before it exploded.",20,65,"Cool Head","Work",fx(mood=4,perf=4),req={"hasJob":True,"minTraits":{"calm":65}},w=1.6),
T("a_brave_stand","You spoke up when no one else would. People remembered it.",18,70,"Speaking Up","Life",fx(mood=4,karma=2),req={"minTraits":{"bravery":65}},w=1.6),
T("a_shy_call","You put off an awkward phone call for days and it hung over your head.",18,70,"Dreaded Call","Life",fx(mood=-3,stress=4),req={"maxTraits":{"bravery":35}},w=1.6),
T("a_kind_rep","Everyone around you describes you as 'the kind one.' It shows.",18,80,"Known for Kindness","Friends",fx(mood=4,charm=2),req={"minTraits":{"kindness":65}},w=1.6),
T("a_selfish_call","A friend said you only call when you need something. It stung.",18,70,"Fair Point","Friends",fx(mood=-4,rel={"friend":-3}),req={"maxTraits":{"kindness":30}},w=1.6),
T("a_honest_boss","Your boss trusts you with the important stuff because you've always been straight with them.",20,65,"Straight Shooter","Work",fx(mood=3,perf=3),req={"hasJob":True,"minTraits":{"honesty":65}},w=1.6),
T("a_fib_caught","A fib you told caught up with you at work.",20,65,"Caught in a Fib","Work",fx(mood=-5,perf=-4,stress=4),req={"hasJob":True,"maxTraits":{"honesty":35}},w=1.6),
P("a_flu_shot","A nurse is offering flu shots at work. Your childhood fear of needles comes rushing back.",18,70,"Flu Shot","Health",[
 C("Stay calm and take it","You breathed slowly and finished it in two seconds.",fx(mood=2,health=1,tr={"calm":3,"bravery":3})),
 C("Make a fuss","You made such a fuss everyone in the office looked over.",fx(mood=-3,tr={"calm":-2})),
 C("Skip it","You skipped it and caught the flu a month later.",fx(mood=-1,health=-3))],req={"mem":"needle_fit"},cd=5),
P("a_doctor_bite_story","At a family dinner, someone brings up the time you bit the doctor when you were little.",18,60,"The Doctor Story","Family",[
 C("Laugh along","You laughed so hard you almost cried. Family stories are the best.",fx(mood=6,rel={"parents":2},tr={"calm":2})),
 C("Get embarrassed","You turned red and begged them to stop.",fx(mood=-3,tr={"calm":-1}))],req={"mem":"bit_doctor"},cd=12,w=1.5),
P("a_temper_flare","Someone cuts in front of you in line and your temper starts to boil.",18,60,"Short Fuse","Life",[
 C("Take a breath","You counted to ten and let it go.",fx(mood=2,tr={"calm":4,"temper":-3})),
 C("Snap at them","You raised your voice. People stared and the person apologized, a little scared.",fx(mood=-3,karma=-1,tr={"temper":3,"calm":-2})),
 C("Walk away","You walked off and stewed for the rest of the day.",fx(mood=-2,stress=3))],req={"minTraits":{"temper":65}},cd=5,w=1.6),
P("a_nerves_interview","You're nervous about a big conversation and your hands start shaking.",18,60,"Nerves","Life",[
 C("Push through","You walked in and did it anyway. It went fine.",fx(mood=4,tr={"bravery":4,"calm":2})),
 C("Rehearse in the mirror","You practiced until it felt natural.",fx(mood=2,smarts=1,tr={"calm":3})),
 C("Back out","You called and cancelled. The relief didn't last.",fx(mood=-4,tr={"bravery":-4}))],req={"maxTraits":{"bravery":40}},cd=6,w=1.6),
]
def addto(fn,evs):
    p=os.path.join(D,fn);d=json.load(open(p));have={e["id"] for e in d["events"]};n=0
    for e in evs:
        if e["id"] not in have:d["events"].append(e);n+=1
    json.dump(d,open(p,"w"),indent=1,ensure_ascii=False);print(fn,"+",n)
# split adult list into prompts (have choices) vs timeline for the right files
addto("events_child.json",child)
addto("events_teen.json",teen)
addto("events_adult.json",[e for e in adult if "choices" not in e])
addto("events_life.json",[e for e in adult if "choices" in e])
# fixes to existing events
p=os.path.join(D,"events_life.json");d=json.load(open(p))
for e in d["events"]:
    if e["id"]=="l_pet_sick":e["minAge"]=18
json.dump(d,open(p,"w"),indent=1,ensure_ascii=False)
p=os.path.join(D,"events_child.json");d=json.load(open(p))
for e in d["events"]:
    if e["id"]=="c_bully":
        for c in e["choices"]:
            if c["text"]=="Stand up to them":c["effects"]=c.get("effects",{});c["effects"].setdefault("traits",{"bravery":5,"temper":2})
json.dump(d,open(p,"w"),indent=1,ensure_ascii=False)

for e in d["events"]:
    if e["id"] in ("c_shots","c_booster","c_first_day"):e["weight"]=5
json.dump(d,open(p,"w"),indent=1,ensure_ascii=False)
