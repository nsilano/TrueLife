#!/usr/bin/env python3
"""Adds title + cat (banner label) to every event. Safe to re-run; run after gen_life_events.py."""
import json, glob, re
T = {
"a_roommate":("Leftover Thief","Home"),"a_college_party":("Table Dancer","School"),"a_all_nighter":("All-Nighter","School"),"a_study_abroad":("Study Abroad","School"),
"a_coworker_friend":("Break-Room Buddy","Work"),"a_boss_praise":("Boss's Praise","Work"),"a_work_mistake":("Reply All","Work"),"a_layoffs":("Layoffs","Work"),
"a_side_hustle":("Side Hustle","Money"),"a_lottery":("Scratch-Off","Money"),"a_car_trouble":("Car Trouble","Vehicle"),"a_speeding":("Speeding Ticket","Vehicle"),
"a_wedding_guest":("Wedding Invitation","Friends"),"a_date_night":("Date Night","Love"),"a_partner_fight":("Chore War","Love"),"a_partner_cheat":("Suspicious Messages","Love"),
"a_meet_cute":("Meet-Cute","Love"),"a_parent_sick":("Parent in the Hospital","Family"),"a_parent_help":("Moving Day","Family"),"a_sibling_loan":("Sibling Loan","Family"),
"a_child_school":("Report Card","Family"),"a_child_trouble":("Principal's Office","Family"),"a_child_milestone":("I Love You","Family"),"a_back_pain":("Thrown Back","Health"),
"a_insomnia":("Sleepless Nights","Health"),"a_burnout":("Burnout","Health"),"a_marathon":("Half Marathon","Fitness"),"a_cooking":("Kitchen Skills","Life"),
"a_investment":("Can't-Lose Investment","Money"),"a_inheritance":("Surprise Inheritance","Money"),"a_house":("Starter Home","Home"),"a_reunion":("Reunion","Friends"),
"a_road_rage":("Road Rage","Vehicle"),"a_found_hobby":("New Hobby","Life"),"a_neighbor_dispute":("Parking War","Neighbors"),"a_accident":("Serious Accident","Health"),"a_freak_accident":("Close Call","Life"),
"c_first_word":("First Word","Family"),"c_first_steps":("First Steps","Family"),"c_ate_crayon":("Crayon Snack","Family"),"c_tantrum":("Cereal Aisle Tantrum","Family"),
"c_imaginary_friend":("Imaginary Friend","Family"),"c_lost_tooth":("Tooth Fairy","Family"),"c_new_sibling":("New Sibling","Family"),"c_sibling_fight":("Remote Control War","Family"),
"c_sibling_fort":("Blanket Fort","Family"),"c_birthday_party":("Birthday Party","Family"),"c_chickenpox":("Chickenpox","Health"),"c_spelling_bee":("Spelling Bee","School"),
"c_new_friend_school":("Lunchtime Trade","School"),"c_friend_sleepover":("Sleepover","Friends"),"c_broken_arm":("Tree Fall","Health"),"c_asthma":("Coughing Fit","Health"),
"c_science_fair":("Science Fair","School"),"c_bully":("Lunch Tray Bully","School"),"c_found_wallet":("Found Wallet","Life"),"c_pet_puppy":("Free Puppies","Pets"),
"c_piano":("Piano Lessons","Family"),"c_detention":("Detention","School"),"c_family_trip":("Family Road Trip","Family"),"c_parents_argue":("Late-Night Argument","Family"),
"c_stage_play":("School Play","School"),"c_honor_roll":("Honor Roll","School"),"c_lemonade":("Lemonade Stand","Money"),"c_flu_school":("Class Flu","Health"),
"c_cheat_test":("Peeking Neighbor","School"),"c_bike":("Training Wheels Off","Family"),
"l_dui":("Drinks and Keys","Crime"),"l_dui_social":("One Too Many","Crime"),"l_hangover":("Hangover","Health"),"l_drink_friend":("Friend's Concern","Friends"),
"l_cough":("Smoker's Cough","Health"),"l_offered_cig":("Behind the School","Peer Pressure"),"l_offered_drink":("Underage Drink","Peer Pressure"),"l_gym_buddy":("Workout Partner","Fitness"),
"l_marathon":("Local Marathon","Fitness"),"l_out_of_breath":("Winded","Health"),"l_burnout":("Running on Empty","Health"),"l_panic":("Panic Attack","Health"),
"l_pet_sick":("Sick Pet","Pets"),"l_pet_chewed":("Chewed Shoes","Pets"),"l_pet_cuddle":("Pet Cuddle","Pets"),"l_stray":("Stray Follower","Pets"),
"l_landlord":("Rent Increase","Landlord"),"l_bad_neighbor":("Drumming Neighbor","Neighbors"),"l_roof":("Storm Damage","Home"),"l_water_heater":("Cold Shower","Home"),
"l_housewarming":("Housewarming","Home"),"l_shelter":("Shelter Night","Hard Times"),"l_street_kindness":("Stranger's Kindness","Hard Times"),"l_debt_collector":("Debt Collector","Money"),
"l_found_cash":("Found Cash","Money"),"l_scam_call":("Suspicious Call","Money"),"l_market_tip":("Hot Stock Tip","Money"),"l_old_friend_heist":("One Easy Job","Crime"),
"l_record_job":("Background Check","Work"),
"p_cellmate":("New Cellmate","Prison"),"p_contraband":("Contraband Offer","Prison"),"p_riot":("Riot","Prison"),"p_visitor":("Visitor","Prison"),
"p_job":("Prison Job","Prison"),"p_lawyer_letter":("Appeal Offer","Prison"),"p_bully":("Protection Racket","Prison"),
"l_partner_job":("Partner's Promotion","Love"),"l_kid_pet":("Puppy Begging","Family"),
"s_grandkid":("Grandchild","Family"),"s_fall":("Bathroom Fall","Health"),"s_book_club":("Book Club","Friends"),"s_garden":("Tomato Harvest","Life"),
"s_scam_call":("Bank Impersonator","Money"),"s_cruise":("Cruise Pitch","Money"),"s_tech":("Video Call Lesson","Family"),"s_memory":("Forgetful","Health"),
"s_old_friend":("Old Friend Calls","Friends"),"s_volunteer":("Library Volunteer","Life"),"s_birthday":("Surprise Party","Family"),"s_will":("Writing a Will","Money"),"s_centenarian":("100th Birthday","Life"),
"t_voice_crack":("Voice Crack","School"),"t_acne":("Breakout","Health"),"t_growth_spurt":("Growth Spurt","Life"),"t_crush":("Big Crush","Love"),"t_school_dance":("School Dance","Love"),
"t_party":("Parents Out of Town","Peer Pressure"),"t_learners_permit":("Learner's Permit","Vehicle"),"t_drivers_test":("Driving Test","Vehicle"),"t_sports_team":("Team Tryouts","School"),
"t_band":("Garage Band","Friends"),"t_social_media":("Gone Viral","Social"),"t_embarrassing_photo":("Baby Photos","Family"),"t_curfew":("Grounded","Family"),
"t_test_scores":("Entrance Exam","School"),"t_failed_class":("Failed Class","School"),"t_vaping":("Vape Offer","Peer Pressure"),"t_friend_drama":("Friend Drama","Friends"),
"t_new_friend":("Club Friend","Friends"),"t_sibling_borrow":("Borrowed Hoodie","Family"),"t_mono":("Mono","Health"),"t_debate":("Debate Champion","School"),
"t_teacher_mentor":("Teacher's Faith","School"),"t_cheat_exam":("Exam Answers","School"),"t_lost_phone":("Lost Phone","Life"),"t_volunteer":("Animal Shelter","Life"),
"t_sneak_out":("Midnight Meteor","Peer Pressure"),"t_first_kiss":("First Kiss","Love")}
miss=[]
for f in sorted(glob.glob("content/events_*.json")):
    d=json.load(open(f));
    for e in d["events"]:
        t=T.get(e["id"])
        if not t: miss.append(e["id"]);t=(re.sub(r"^[a-z]_","",e["id"]).replace("_"," ").title(),"Life")
        e["title"],e["cat"]=t
    json.dump(d,open(f,"w"),indent=1,ensure_ascii=False)
print("missing:",miss)
