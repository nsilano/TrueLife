"""Adds a batch of extra random events (timeline lines and choice prompts) to web/content/events_*.json.
Run once; it skips ids that already exist. Safe: nothing here arrests the player or changes their life course."""
import json,os
D=os.path.join(os.path.dirname(__file__),"..","content")
def fx(mood=0,health=0,smarts=0,charm=0,energy=0,money=0,rel=None,stress=0,fit=0,karma=0,grades=0,perf=0):
    st={k:v for k,v in dict(mood=mood,health=health,smarts=smarts,charm=charm,energy=energy).items() if v}
    o={}
    if st:o["stats"]=st
    if money:o["money"]=money
    if rel:o["relationship"]=rel
    if stress:o["stress"]=stress
    if fit:o["fitness"]=fit
    if karma:o["karma"]=karma
    if grades:o["grades"]=grades
    if perf:o["performance"]=perf
    return o
def T(i,text,a,b,title,cat,e=None,req=None,once=False,w=None,cd=None):
    d={"id":i,"text":text,"minAge":a,"maxAge":b,"effects":e or {},"title":title,"cat":cat}
    if req:d["requires"]=req
    if once:d["once"]=True
    if w:d["weight"]=w
    if cd:d["cooldown"]=cd
    return d
def P(i,text,a,b,title,cat,choices,req=None,cd=8,w=None):
    d={"id":i,"text":text,"minAge":a,"maxAge":b,"cooldown":cd,"choices":choices,"title":title,"cat":cat}
    if req:d["requires"]=req
    if w:d["weight"]=w
    return d
def C(text,result,e=None,chance=None,fres=None,fe=None):
    d={"text":text,"result":result,"effects":e or {}}
    if chance is not None:d["chance"]=chance;d["failResult"]=fres;d["failEffects"]=fe or {}
    return d

child=[
T("c_puddle","You jumped in every puddle on the way home and got soaked.",2,9,"Puddle Jumper","Family",fx(mood=4,health=-1)),
T("c_tooth","You lost a baby tooth and left it under the pillow. A coin showed up overnight.",5,9,"Tooth Fairy","Family",fx(mood=5,money=5)),
T("c_pillow_fort","You built a giant blanket fort and refused to come out for dinner.",3,10,"Fort Builder","Family",fx(mood=5,smarts=1)),
T("c_lemonade","You ran a lemonade stand. Most of the profit was your own thirst.",6,12,"Lemonade Stand","Money",fx(mood=3,money=12,smarts=1)),
T("c_show_tell","You brought a weird rock to show and tell. It was a hit.",5,9,"Show and Tell","School",fx(mood=4,charm=1)),
T("c_spelling","You won the class spelling bee by one word.",7,12,"Spelling Bee","School",fx(mood=6,smarts=2,grades=2),req={"inSchool":True}),
T("c_lost_mitten","You lost a mitten for the third time this winter.",3,10,"Lost Mitten","Family",fx(mood=-2)),
T("c_bike","You finally learned to ride a bike without training wheels.",4,9,"Two Wheels","Family",fx(mood=7,fit=1),once=True),
T("c_swim","You passed your swimming level and got a little badge.",5,11,"Swim Badge","Health",fx(mood=5,health=1,fit=1)),
T("c_nightmare","You woke up from a nightmare and slept in your parents' room.",3,8,"Bad Dream","Family",fx(mood=-2,energy=-5,rel={"parents":2})),
T("c_bug_collection","You started a bug collection. Your {mother} asked you to keep it outside.",5,11,"Bug Collector","Family",fx(mood=3,smarts=2)),
T("c_school_play","You were a tree in the school play and took it very seriously.",5,10,"Tree in the Play","School",fx(mood=4,charm=2),req={"inSchool":True}),
T("c_field_trip","The class went on a field trip and you got to sit next to your best friend.",6,12,"Field Trip","School",fx(mood=5,smarts=1),req={"inSchool":True}),
T("c_cartoon","You watched your favorite cartoon so much you could recite it.",3,10,"Cartoon Marathon","Family",fx(mood=4,energy=-3)),
T("c_sleepover","You had your first sleepover and stayed up way too late.",6,12,"First Sleepover","Friends",fx(mood=7,energy=-8),req={"inSchool":True}),
T("c_scraped_knee","You fell off the swing and scraped both knees. Brave face, though.",3,10,"Scraped Knees","Health",fx(mood=-2,health=-2)),
T("c_birthday_cake","Your birthday cake had too many candles and a lot of frosting on your face.",3,12,"Cake Face","Family",fx(mood=7)),
T("c_pet_rock","You adopted a pet rock and gave it a name.",4,9,"Pet Rock","Family",fx(mood=3)),
T("c_recess_game","You invented a recess game that the whole class started playing.",6,12,"Recess Inventor","School",fx(mood=6,charm=2),req={"inSchool":True}),
T("c_broken_vase","You broke a vase and hid the pieces. Nobody has noticed yet.",4,10,"Broken Vase","Family",fx(mood=-2,karma=-1)),
T("c_library_card","You got your own library card and checked out five books at once.",5,11,"Library Card","School",fx(mood=4,smarts=3)),
T("c_snow_day","School was cancelled for a snow day. You built a snowman the size of your dad.",5,12,"Snow Day","Family",fx(mood=8,fit=1)),
T("c_grandparent_cookies","Your grandparent baked you a whole tray of cookies. You shared maybe two.",3,12,"Cookie Day","Family",fx(mood=6)),
T("c_talent_show","You joined the school talent show. Your act was loud and mostly on time.",7,12,"Talent Show","School",fx(mood=5,charm=2),req={"inSchool":True}),
T("c_lost_in_store","You got lost in the grocery store for ten minutes. A friendly cashier helped you find your family.",3,8,"Lost in the Store","Family",fx(mood=-3,stress=3)),
T("c_gold_star","Your teacher gave you a gold star for being helpful.",5,10,"Gold Star","School",fx(mood=5,grades=1),req={"inSchool":True}),
T("c_dentist","The dentist said your teeth look great and gave you a tiny toy.",4,12,"Dentist Visit","Health",fx(mood=3,health=1)),
]
teen=[
T("t_new_haircut","You tried a new haircut. The first mirror check was a gamble.",13,17,"New Look","Friends",fx(mood=3,charm=2)),
T("t_group_chat","Your group chat went off at 2 a.m. about absolutely nothing.",13,17,"Group Chat","Friends",fx(mood=3,energy=-6)),
T("t_embarrass_parent","Your {mother} embarrassed you in front of your friends. You wanted to vanish.",13,17,"Mortifying","Family",fx(mood=-4,rel={"mother":1})),
T("t_pop_quiz","A surprise pop quiz landed on a day you didn't study.",13,18,"Pop Quiz","School",fx(mood=-3,grades=-1),req={"inSchool":True}),
T("t_acing_test","You aced a test you were sure you'd bombed.",13,18,"Surprise A","School",fx(mood=6,smarts=1,grades=2),req={"inSchool":True}),
T("t_school_dance","You went to the school dance and spent most of it by the snack table.",13,17,"School Dance","Friends",fx(mood=3,charm=1),req={"inSchool":True}),
T("t_concert_friends","You went to a concert with friends and lost your voice singing.",14,18,"Concert Night","Friends",fx(mood=8,energy=-8,money=-20)),
T("t_growth_spurt","You grew three inches over the summer. Nothing fits anymore.",13,16,"Growth Spurt","Health",fx(mood=2,health=1),once=True),
T("t_phone_lost","You lost your phone for a whole afternoon and found it in your coat.",13,18,"Lost Phone","Family",fx(mood=-2,stress=4)),
T("t_first_job_idea","You started thinking about what you want to do after school.",14,18,"Big Question","School",fx(smarts=1,mood=1)),
T("t_yearbook","You were voted funniest in your grade for the yearbook.",15,18,"Yearbook Superlative","School",fx(mood=7,charm=2),req={"inSchool":True}),
T("t_study_group","A study group saved your grade before finals.",14,18,"Study Group","School",fx(mood=3,smarts=2,grades=3),req={"inSchool":True}),
T("t_gym_class","You ran the mile in gym class faster than you ever have.",13,18,"Personal Best","School",fx(mood=4,fit=1,health=1),req={"inSchool":True}),
T("t_bad_acne","Your skin broke out right before picture day.",13,17,"Picture Day","Health",fx(mood=-5,charm=-1)),
T("t_diner_late","You and your friends sat at a diner until it closed, laughing at nothing.",15,18,"Late Night Diner","Friends",fx(mood=7,money=-12)),
T("t_awkward_text","You sent a text to the wrong person. It was about them.",14,18,"Wrong Chat","Friends",fx(mood=-4,stress=3)),
T("t_new_hobby","You picked up a new hobby and talked about it nonstop for a week.",13,17,"New Obsession","Life",fx(mood=4,smarts=1)),
T("t_babysit","You babysat a neighbor's kids and earned some pocket money.",13,17,"Babysitting Gig","Money",fx(mood=2,money=35,energy=-5)),
T("t_lost_wallet_found","You found a wallet on the sidewalk and turned it in. The owner was very grateful.",14,18,"Found Wallet","Life",fx(mood=5,karma=4,money=10)),
T("t_overslept","You overslept on exam day and sprinted to school.",14,18,"Overslept","School",fx(mood=-3,stress=6),req={"inSchool":True}),
T("t_first_prom_ask","Someone asked you to the school prom in a very elaborate way.",16,18,"Promposal","Love",fx(mood=8,charm=2),req={"inSchool":True},once=True),
T("t_parent_curfew","Your {father} moved your curfew an hour earlier. You were not happy.",14,17,"New Curfew","Family",fx(mood=-4,rel={"father":-1})),
T("t_road_trip_friends","You took a day trip with friends. The snacks lasted twenty minutes.",15,18,"Day Trip","Friends",fx(mood=7,money=-15)),
T("t_nap_in_class","You fell asleep in class. The teacher let it slide this time.",13,18,"Class Nap","School",fx(mood=1,energy=6),req={"inSchool":True}),
T("t_mixtape","A friend made you a playlist that perfectly matched your mood.",13,18,"The Playlist","Friends",fx(mood=5)),
]
adult=[
T("a_coffee_spill","You spilled coffee all over your shirt right before an important meeting.",18,59,"Coffee Disaster","Work",fx(mood=-4,stress=4),req={"hasJob":True}),
T("a_new_mattress","You finally bought a good mattress and slept like a baby.",20,59,"Great Mattress","Home",fx(mood=4,health=2,energy=10,money=-120)),
T("a_traffic","You sat in traffic for two hours. You learned the radio's whole playlist.",18,59,"Gridlock","Life",fx(mood=-4,stress=5),req={"hasCar":True}),
T("a_neighbor_cookies","A neighbor left cookies at your door with a thank-you note.",18,70,"Neighborly","Home",fx(mood=5)),
T("a_friend_dinner","A friend cooked you a surprisingly great dinner.",18,59,"Dinner Guest","Friends",fx(mood=6,health=1)),
T("a_free_coffee","The barista gave you a free coffee for no reason. Your day got better.",18,70,"Free Coffee","Life",fx(mood=3)),
T("a_gym_streak","You kept a steady gym streak for a whole month.",18,55,"Gym Streak","Fitness",fx(mood=4,fit=2,health=2,energy=-5)),
T("a_lottery_small","You won a small prize on a scratch card.",18,80,"Small Win","Money",fx(mood=5,money=75),w=0.7),
T("a_bad_haircut","You tried a new barber and regretted it for six weeks.",18,59,"Bad Haircut","Life",fx(mood=-4,charm=-1)),
T("a_work_lunch","Your coworkers organized a team lunch and you actually enjoyed it.",20,59,"Team Lunch","Work",fx(mood=4,perf=2),req={"hasJob":True}),
T("a_phone_screen","You dropped your phone and cracked the screen. Typical.",18,70,"Cracked Screen","Life",fx(mood=-4,money=-60)),
T("a_weekend_hike","You spent a weekend hiking and came back sore and happy.",18,59,"Weekend Hike","Fitness",fx(mood=6,health=2,fit=1,energy=-8)),
T("a_old_friend","You ran into an old friend you hadn't seen in years.",20,70,"Old Friend","Friends",fx(mood=7)),
T("a_burnt_dinner","You burned dinner and ordered takeout instead.",18,59,"Burnt Dinner","Home",fx(mood=-2,money=-25)),
T("a_savings_bump","You checked your savings and realized you're doing better than you thought.",22,60,"Good Numbers","Money",fx(mood=5,stress=-3),req={"minMoney":2000}),
T("a_late_bill","A surprise bill showed up in the mail.",20,70,"Surprise Bill","Money",fx(mood=-4,stress=4,money=-90)),
T("a_job_stress","Work piled up and you felt the weight of it for a week.",20,59,"Pile of Work","Work",fx(mood=-4,stress=7,perf=-2),req={"hasJob":True}),
T("a_good_review","Your manager gave you a glowing performance review.",20,59,"Great Review","Work",fx(mood=6,perf=5),req={"hasJob":True}),
T("a_partner_surprise","{partner} surprised you with a thoughtful little gift.",18,80,"Sweet Surprise","Love",fx(mood=7,rel={"partner":5}),req={"hasPartner":True}),
T("a_partner_cook","{partner} cooked dinner and the kitchen survived.",18,80,"Home Cooked","Love",fx(mood=5,rel={"partner":3}),req={"hasPartner":True}),
T("a_date_night","You and {partner} had a perfect date night.",18,70,"Date Night","Love",fx(mood=6,rel={"partner":4},money=-40),req={"hasPartner":True}),
T("a_forgot_anniv","You forgot a little date that mattered to {partner}.",18,70,"Forgot the Date","Love",fx(mood=-4,rel={"partner":-4}),req={"hasPartner":True}),
T("a_sibling_call","Your {sibling} called just to chat for an hour.",18,80,"Sibling Catch-Up","Family",fx(mood=5,rel={"sibling":3})),
T("a_parent_visit","You visited your {mother} for the weekend and ate way too much.",18,60,"Family Weekend","Family",fx(mood=6,rel={"mother":3})),
T("a_pet_cuddle","Your {pet} curled up on your lap all evening.",18,80,"Cozy Pet","Pets",fx(mood=6,stress=-4,rel={"pet":3}),req={"hasPet":True}),
T("a_pet_mess","Your {pet} destroyed something you liked. You can't stay mad.",18,80,"Pet Chaos","Pets",fx(mood=-1,money=-25,rel={"pet":1}),req={"hasPet":True}),
T("a_car_wash","You washed your {car} and it looks brand new.",18,70,"Fresh Wash","Vehicle",fx(mood=3),req={"hasCar":True}),
T("a_flat_tire","You got a flat tire on the way to work.",18,70,"Flat Tire","Vehicle",fx(mood=-4,money=-80,stress=4),req={"hasCar":True}),
T("a_rent_hike","Your landlord raised the rent by a little.",20,59,"Rent Hike","Home",fx(mood=-4,stress=5),req={"home":"rent"}),
T("a_good_sleep","You slept eight full hours and woke up feeling unstoppable.",18,60,"Great Sleep","Health",fx(mood=5,health=2,energy=12)),
T("a_cold","You came down with a nasty cold and spent a week sniffling.",18,70,"Common Cold","Health",fx(mood=-4,health=-3,energy=-10)),
T("a_bookstore","You lost an afternoon in a bookstore and left with a stack.",18,70,"Bookstore Trip","Life",fx(mood=4,smarts=2,money=-30)),
T("a_charity_run","You joined a charity run and finished with a big smile.",18,55,"Charity Run","Fitness",fx(mood=6,karma=3,fit=1)),
T("a_dinner_party","You hosted a dinner party and everyone stayed way too late.",22,65,"Dinner Party","Friends",fx(mood=7,charm=1,money=-60)),
T("a_taxes_refund","Your tax refund came in earlier than you expected.",20,70,"Tax Refund","Money",fx(mood=6,money=300),req={"hasJob":True}),
T("a_wrong_number","A wrong number turned into a surprisingly nice conversation.",18,70,"Wrong Number","Life",fx(mood=3,charm=1)),
]
senior=[
T("s_garden","You spent the whole spring in the garden. The tomatoes thanked you.",60,95,"Garden Season","Life",fx(mood=6,health=1,fit=1)),
T("s_crossword","You finished the hardest crossword of the week without help.",60,95,"Crossword Champion","Life",fx(mood=5,smarts=2)),
T("s_old_photos","You went through old photo albums and smiled at every page.",60,95,"Old Photos","Family",fx(mood=6)),
T("s_bad_knee","Your knee acted up and stairs became an adventure.",60,95,"Creaky Knee","Health",fx(mood=-4,health=-2)),
T("s_grandkid_visit","Your grandchildren visited and the house was full of noise and joy.",60,95,"Grandkid Weekend","Family",fx(mood=9,energy=-8)),
T("s_park_bench","You spent an afternoon on a park bench, watching the world go by.",60,95,"Park Bench","Life",fx(mood=4,stress=-5)),
T("s_new_friend_class","You joined a community class and met someone fun.",60,95,"Community Class","Friends",fx(mood=6,charm=1)),
T("s_afternoon_nap","A long afternoon nap fixed everything.",62,95,"Perfect Nap","Health",fx(mood=3,energy=10)),
T("s_memory_slip","You forgot why you walked into the kitchen. Again.",62,95,"Senior Moment","Health",fx(mood=-2)),
T("s_old_song","An old song came on the radio and took you back fifty years.",60,95,"Old Song","Life",fx(mood=6)),
T("s_dr_checkup","Your checkup went well. The doctor said to keep doing what you're doing.",60,95,"Clean Checkup","Health",fx(mood=5,health=2)),
T("s_book_club","You started a book club and ended up mostly eating snacks.",60,95,"Book Club","Friends",fx(mood=5,smarts=1)),
]
life=[
P("p_found_cash","You spot a folded stack of bills on the sidewalk and nobody is around.",14,80,"Found Cash","Life",[
 C("Keep it","You pocketed the cash. It paid for a nice dinner.",fx(money=120,karma=-2,mood=2)),
 C("Look for the owner","You asked around and found the owner. They were beyond grateful.",fx(karma=4,mood=5,money=20),chance=0.6,fres="You couldn't find the owner and donated it instead.",fe=fx(karma=3,mood=2))]),
P("p_stray","A stray animal follows you home and looks up at you.",6,80,"Stray Friend","Pets",[
 C("Feed it a snack","You fed it and it wandered off happy.",fx(mood=4,karma=2)),
 C("Shoo it away","You went inside and felt a little guilty.",fx(mood=-2)),
 C("Call it a day and leave it be","You gave it a pet and kept walking.",fx(mood=1))]),
P("p_rainy_choice","It's pouring and your friends invite you out.",13,60,"Rainy Night","Friends",[
 C("Go out anyway","You got soaked and had a great time.",fx(mood=7,energy=-8,money=-20,health=-1)),
 C("Stay home and relax","You stayed in with a blanket and a movie.",fx(mood=4,energy=8))]),
P("p_street_performer","A street performer is playing something beautiful.",10,80,"Street Music","Life",[
 C("Drop a few dollars","You tipped and stayed for the whole song.",fx(mood=5,money=-5,karma=1)),
 C("Keep walking","You kept moving and humming the tune.",fx(mood=1))]),
P("p_group_trip","Friends are planning a quick weekend trip and want you to come.",18,55,"Weekend Getaway","Friends",[
 C("Go","You went and made memories you'll retell for years.",fx(mood=9,money=-150,energy=-10)),
 C("Skip it","You stayed home and saved your money.",fx(mood=-2,money=0))]),
P("p_late_work","Your boss asks you to work late on a project.",18,59,"After-Hours Ask","Work",[
 C("Stay and help","You put in the hours and your boss noticed.",fx(perf=6,stress=5,energy=-10,mood=-2)),
 C("Politely decline","You left on time. Your boss didn't love it.",fx(perf=-3,mood=2))],req={"hasJob":True}),
P("p_borrow","A friend asks to borrow some money.",18,70,"Money Favor","Friends",[
 C("Lend it","You lent it. A while later they paid you back with a thank-you.",fx(money=-100,karma=2,mood=2),chance=0.7,fres="They never mentioned it again. You never saw the money.",fe=fx(money=-100,mood=-4,karma=1)),
 C("Say no","You said no politely and they understood.",fx(mood=-1))],req={"minMoney":300}),
P("p_sale","A big sale is on at your favorite store.",16,70,"Big Sale","Money",[
 C("Splurge","You came home with bags and a smile.",fx(money=-180,mood=6,charm=1)),
 C("Window shop only","You kept your wallet closed and felt responsible.",fx(mood=1,stress=-2))],req={"minMoney":200}),
P("p_spicy_food","A friend dares you to eat something extremely spicy.",13,55,"Spice Dare","Friends",[
 C("Take the dare","You ate it and cried happy tears. Everyone cheered.",fx(mood=6,charm=1,health=-1)),
 C("Pass","You laughed it off and had a mild snack instead.",fx(mood=1))]),
P("p_karaoke","A friend drags you to a karaoke night.",16,60,"Karaoke Night","Friends",[
 C("Grab the mic","You sang your heart out. The crowd loved it.",fx(mood=7,charm=2,energy=-5),chance=0.6,fres="You went off-key and the room went quiet. Then everyone cheered anyway.",fe=fx(mood=2,charm=1)),
 C("Cheer from the sidelines","You clapped for everyone else.",fx(mood=3))]),
P("p_loud_neighbor","Your neighbor is playing loud music late at night.",18,70,"Loud Neighbor","Neighbors",[
 C("Knock and ask nicely","They turned it down and apologized.",fx(mood=3,karma=1),chance=0.75,fres="They shrugged and turned it up. You got no sleep.",fe=fx(mood=-4,energy=-10)),
 C("Use earplugs","You drifted off with earplugs in.",fx(mood=-1,energy=-3))]),
P("p_new_phone","Your phone is acting up and a shiny new model just came out.",16,70,"Upgrade Time","Money",[
 C("Upgrade","You bought the new phone and love it.",fx(money=-350,mood=6)),
 C("Keep the old one","You kept the old phone going another year.",fx(mood=-1))],req={"minMoney":500}),
P("p_hair_color","You're thinking of changing your look.",14,60,"New Look","Life",[
 C("Go bold","You went bold and got compliments all week.",fx(mood=6,charm=2,money=-60),chance=0.65,fres="It looked wrong. You wore a hat for a month.",fe=fx(mood=-4,charm=-1,money=-60)),
 C("Stay classic","You stuck with your usual style.",fx(mood=1))]),
P("p_gym_buddy","A coworker or classmate invites you to a morning workout.",16,55,"Workout Invite","Fitness",[
 C("Join in","You showed up at 6 a.m. and survived.",fx(fit=2,health=2,mood=3,energy=-8)),
 C("Sleep in","You slept in and felt only slightly guilty.",fx(energy=6,mood=1))]),
P("p_charity","A kid is collecting donations for a school fundraiser.",13,80,"Fundraiser","Life",[
 C("Donate $20","You gave a little and felt good.",fx(money=-20,karma=3,mood=3)),
 C("Say sorry, not today","You smiled and kept going.",fx(mood=0))],req={"minMoney":50}),
P("p_diet_dare","Your friends are starting a healthy eating challenge.",16,60,"Eating Challenge","Fitness",[
 C("Join","You ate healthy for a month and felt great.",fx(health=3,fit=1,mood=3,energy=5)),
 C("Skip it","You kept eating whatever you liked.",fx(mood=2))]),
P("p_all_nighter_game","A new game just came out and you can't put it down.",13,45,"Gaming Binge","Life",[
 C("Play all night","You played until sunrise. Fun, but you paid for it.",fx(mood=6,energy=-18,health=-1)),
 C("Go to bed on time","You went to bed and still dreamed about the game.",fx(mood=2,energy=5))]),
P("p_museum","A free museum day is happening in town.",8,80,"Museum Day","Life",[
 C("Go check it out","You wandered the halls and learned something.",fx(smarts=2,mood=4)),
 C("Skip it","You spent the day at home instead.",fx(mood=1))]),
P("p_cooking_class","You find a cooking class that looks fun.",16,70,"Cooking Class","Life",[
 C("Sign up","You made a decent pasta and a new friend.",fx(mood=5,smarts=1,money=-45,charm=1)),
 C("Cook from videos instead","You tried a few recipes at home. One was great.",fx(mood=2,money=-10))]),
P("p_blind_date","A friend wants to set you up on a blind date.",18,60,"Blind Date","Love",[
 C("Go for it","The date was lovely, and you laughed all night.",fx(mood=6,charm=2),chance=0.55,fres="The date was awkward. At least the food was good.",fe=fx(mood=-2,money=-30)),
 C("Politely decline","You declined and kept your evening to yourself.",fx(mood=0))],req={"hasPartner":False}),
P("p_roommate_chore","Your housemates are fighting over whose turn it is to take out the trash.",16,40,"Trash Duty","Home",[
 C("Take it out yourself","You took it out. Peace restored.",fx(karma=2,mood=1)),
 C("Argue your case","You argued for an hour and lost anyway.",fx(mood=-3,stress=3))]),
P("p_unknown_call","You get a call from an unknown number.",16,80,"Mystery Call","Life",[
 C("Answer it","It was someone with good news about a prize.",fx(mood=3,money=30),chance=0.4,fres="It was a telemarketer who talked for ten minutes.",fe=fx(mood=-2,stress=2)),
 C("Let it ring","You let it go to voicemail and forgot about it.",fx(mood=0))]),
P("p_late_night_snack","It's midnight and the fridge is calling your name.",13,70,"Midnight Snack","Health",[
 C("Raid the fridge","You ate a huge snack and slept great anyway.",fx(mood=3,health=-1)),
 C("Drink some water and sleep","You stuck it out and woke up fresh.",fx(health=1,energy=4))]),
P("p_clean_out","Your closet is overflowing with stuff you never wear.",16,70,"Closet Clean-Out","Home",[
 C("Donate it","You donated a few bags and felt lighter.",fx(karma=3,mood=4,stress=-3)),
 C("Sell it online","You sold some clothes and made a little cash.",fx(money=45,mood=2),chance=0.7,fres="Nobody wanted any of it.",fe=fx(mood=-1))]),
P("p_festival","A local festival is in town with food, music and games.",8,75,"Town Festival","Life",[
 C("Go and have fun","You ate too much and won a small prize.",fx(mood=7,money=-25)),
 C("Skip it","You stayed in and missed the fireworks.",fx(mood=-1))]),
P("p_lost_tourist","A tourist looks completely lost and asks you for directions.",12,80,"Lost Tourist","Life",[
 C("Help them out","They were thrilled and thanked you three times.",fx(karma=3,mood=4)),
 C("Say you're in a hurry","You rushed on and felt a bit bad.",fx(mood=-1))]),
P("p_workplace_gossip","A coworker starts spreading gossip about someone on the team.",18,59,"Office Gossip","Work",[
 C("Stay out of it","You kept quiet and got on with your work.",fx(karma=2,perf=1,mood=1)),
 C("Listen in","You heard everything. It left you with a bad feeling.",fx(mood=-2,karma=-1))],req={"hasJob":True}),
P("p_hot_day","It's a scorching hot day and the pool is open.",8,70,"Hot Day","Life",[
 C("Go for a swim","You spent hours in the water and had a blast.",fx(mood=7,fit=1,health=1,money=-8)),
 C("Stay inside with a fan","You stayed in and napped through the heat.",fx(mood=1,energy=4))]),
P("p_giveaway","You see a free item on the curb with a 'free' sign.",16,80,"Free Stuff","Life",[
 C("Take it home","You took it home and found a use for it.",fx(mood=3,money=25)),
 C("Leave it","You left it for someone else.",fx(mood=0,karma=1))]),
P("p_surprise_party","Your friends are planning a surprise party and one of them hints about it.",13,60,"Party Hint","Friends",[
 C("Act surprised","You played along and they believed you.",fx(mood=7,charm=1)),
 C("Spoil it","You told them you knew. They were a little crushed.",fx(mood=-1,charm=-1))]),
P("p_bakery","A new bakery opens near you and the line is long.",8,80,"New Bakery","Life",[
 C("Wait in line","You waited twenty minutes. The pastry was heavenly.",fx(mood=6,money=-8)),
 C("Try another day","You went home and made toast instead.",fx(mood=-1))]),
P("p_study_or_play","You have a big test tomorrow but your friends are meeting up tonight.",13,22,"Study or Play","School",[
 C("Study","You hit the books and felt prepared.",fx(grades=3,smarts=1,mood=-1)),
 C("Hang out","You had a great time. The test was rough.",fx(mood=5,grades=-2))],req={"inSchool":True}),
P("p_volunteer","A local group is looking for volunteers this weekend.",14,75,"Volunteer Day","Life",[
 C("Sign up","You spent the day helping out and felt proud.",fx(karma=5,mood=5,energy=-8)),
 C("Not this time","You had a lazy weekend.",fx(mood=1))]),
P("p_old_friend_msg","An old friend messages you out of the blue.",16,80,"Old Friend Message","Friends",[
 C("Reply right away","You caught up for an hour and promised to meet soon.",fx(mood=6)),
 C("Leave them on read","You meant to reply and forgot.",fx(mood=-2,karma=-1))]),
]
def addto(fn,evs):
    p=os.path.join(D,fn);d=json.load(open(p));have={e["id"] for e in d["events"]};n=0
    for e in evs:
        if e["id"] not in have:d["events"].append(e);n+=1
    json.dump(d,open(p,"w"),indent=1,ensure_ascii=False);print(fn,"+",n)
addto("events_child.json",child);addto("events_teen.json",teen);addto("events_adult.json",adult)
addto("events_senior.json",senior);addto("events_life.json",life)
