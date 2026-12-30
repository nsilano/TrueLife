import json,sys
E=[]
def ev(id,text,a,b,**k):
  e={"id":id,"text":text,"minAge":a,"maxAge":b};e.update(k);E.append(e)
def C(text,result,effects=None,chance=None,failResult=None,failEffects=None,requires=None):
  c={"text":text,"result":result}
  if effects:c["effects"]=effects
  if chance is not None:c["chance"]=chance
  if failResult:c["failResult"]=failResult
  if failEffects:c["failEffects"]=failEffects
  if requires:c["requires"]=requires
  return c
S=lambda **k:{"stats":k}
# Drinking & smoking
ev("l_dui","You had a few drinks at a party and need to get home. Your {car} is parked outside.",18,80,requires={"hasCar":True,"heavyDrinker":True},cooldown=5,choices=[
 C("Drive home","You made it home, heart pounding the whole way.",{"karma":-3},.75,"You were pulled over and arrested for drunk driving.",{"stats":{"mood":-12},"money":-3000,"criminalRecord":True,"stress":15}),
 C("Call a ride","You called a ride and picked up your car the next morning.",{"money":-40})])
ev("l_dui_social","You've had a couple of drinks and your {car} is parked outside the bar.",18,80,requires={"hasCar":True},cooldown=8,weight=.5,choices=[
 C("Drive home anyway","You got home safe, but you knew it was a stupid risk.",{"karma":-2},.88,"A police checkpoint caught you. You were charged with drunk driving.",{"stats":{"mood":-10},"money":-2500,"criminalRecord":True}),
 C("Leave the car","You took a cab home. Responsible.",{"money":-30})])
ev("l_hangover","You woke up with a brutal hangover and missed half the day.",18,80,requires={"heavyDrinker":True},cooldown=2,effects={"stats":{"health":-2,"mood":-3}})
ev("l_drink_friend","Your friend {friend} pulled you aside and said they're worried about your drinking.",18,80,requires={"heavyDrinker":True},cooldown=6,choices=[
 C("Admit you have a problem","You promised {friend} you'd cut back. It felt good to say it out loud.",{"relationship":{"friend":8},"addict":{"alcohol":-10}}),
 C("Tell them to mind their business","{friend} looked hurt and walked away.",{"relationship":{"friend":-15}})])
ev("l_cough","You've developed a smoker's cough that won't go away.",25,90,requires={"smokes":True},cooldown=6,effects={"stats":{"health":-3,"charm":-1}})
ev("l_offered_cig","A friend offered you a cigarette behind the school.",13,17,requires={"smokes":False},cooldown=4,choices=[
 C("Try one","You coughed through it, but you looked cool. Probably.",{"addict":{"nicotine":15},"stats":{"mood":2}}),
 C("Say no thanks","You passed. Your lungs say thanks.",{"stats":{"mood":1}})])
ev("l_offered_drink","Someone handed you a drink at a party. You're underage.",14,17,cooldown=4,choices=[
 C("Drink it","You got tipsy and had a great night.",{"stats":{"mood":4},"addict":{"alcohol":5}},.8,"You got sick in the host's bathroom and your parents found out.",{"stats":{"mood":-6},"relationship":{"parents":-8}}),
 C("Stick to soda","You stayed sober and drove everyone home in your head.",{"karma":1})])
# Fitness & health
ev("l_gym_buddy","Someone at the gym asked if you wanted to be workout partners.",18,65,requires={"minStats":{"fitness":60}},cooldown=8,effects={"addFriend":True,"stats":{"mood":3}})
ev("l_marathon","A local marathon is coming up. You're in good enough shape to try it.",18,65,requires={"minStats":{"fitness":70}},cooldown=6,choices=[
 C("Run it","You crossed the finish line with tears in your eyes!",{"stats":{"mood":10,"charm":2},"fitness":3},.85,"You hit the wall at mile 20 and had to walk off the course.",{"stats":{"mood":-4,"health":-3}}),
 C("Watch from the sidelines","You cheered on the runners with a coffee in hand.",{"stats":{"mood":1}})])
ev("l_out_of_breath","You got winded climbing a single flight of stairs.",25,80,requires={"maxStats":{"fitness":25}},cooldown=5,effects={"stats":{"mood":-3}})
ev("l_burnout","You've been running on empty. One morning you just couldn't get out of bed.",18,70,requires={"minStats":{"stress":75}},cooldown=4,choices=[
 C("Take a mental health week","You took a week off and slept. You feel human again.",{"stress":-15,"stats":{"mood":4}}),
 C("Push through","You dragged yourself to work. Your body is keeping score.",{"stress":5,"stats":{"health":-4}})])
ev("l_panic","You had a panic attack in the grocery store.",15,80,requires={"minStats":{"stress":70}},cooldown=5,effects={"stats":{"mood":-6}})
# Pets
ev("l_pet_sick","{pet} got sick and the vet says surgery costs $1,500.",5,99,requires={"hasPet":True},cooldown=6,choices=[
 C("Pay for surgery","The surgery went well. {pet} is back to normal.",{"money":-1500,"relationship":{"pet":10}},requires={"minMoney":1500}),
 C("Hope for the best","{pet} pulled through on their own, barely.",{"relationship":{"pet":-5}},.6,"{pet} didn't make it. The house feels empty.",{"stats":{"mood":-10},"petDies":True})])
ev("l_pet_chewed","{pet} chewed up your favorite shoes.",3,99,requires={"hasPet":True},cooldown=5,effects={"stats":{"mood":-2},"money":-80})
ev("l_pet_cuddle","{pet} curled up next to you on a bad day. It helped more than you expected.",3,99,requires={"hasPet":True},cooldown=4,effects={"stats":{"mood":4},"stress":-5})
ev("l_stray","A scruffy stray kept following you home.",8,90,cooldown=10,weight=.5,choices=[
 C("Take it to a shelter","You dropped the stray at a shelter. They'll find it a home.",{"karma":3}),
 C("Feed it","You gave the stray some food. It looked at you like you hung the moon.",{"stats":{"mood":3},"karma":2})])
# Housing
ev("l_landlord","Your landlord announced a big rent increase.",18,90,requires={"home":"rent"},cooldown=6,effects={"stats":{"mood":-3},"stress":5})
ev("l_bad_neighbor","Your upstairs neighbor plays drums at 2 AM.",18,90,requires={"home":"rent"},cooldown=6,choices=[
 C("Complain to them","They apologized and bought a practice pad.",{"stats":{"mood":3}},.6,"They told you to get earplugs. The drumming got louder.",{"stats":{"mood":-3},"stress":5}),
 C("Bang on the ceiling","The drumming stopped. Briefly.",{"stats":{"mood":1}})])
ev("l_roof","A storm tore shingles off your roof. Repairs cost $6,000.",25,99,requires={"home":"own"},cooldown=8,effects={"money":-6000,"stress":6})
ev("l_water_heater","Your water heater died in the middle of winter.",25,99,requires={"home":"own"},cooldown=6,effects={"money":-1400,"stats":{"mood":-3}})
ev("l_housewarming","You threw a housewarming party. Everyone loved the place.",18,80,requires={"home":"own"},once=True,effects={"stats":{"mood":6},"addFriend":True})
ev("l_shelter","You spent the night in a crowded shelter. Someone stole your shoes.",18,99,requires={"home":"none"},cooldown=2,effects={"stats":{"health":-3,"mood":-4}})
ev("l_street_kindness","A stranger bought you a hot meal and asked how you were doing.",18,99,requires={"home":"none"},cooldown=3,effects={"stats":{"mood":5}})
# Money
ev("l_debt_collector","A debt collector keeps calling you at all hours.",18,99,requires={"maxMoney":-5000},cooldown=3,effects={"stress":10,"stats":{"mood":-4}})
ev("l_found_cash","You found $50 on the sidewalk.",6,99,cooldown=12,weight=.5,effects={"money":50,"stats":{"mood":3}})
ev("l_scam_call","Someone called saying your bank account was compromised and asked for your password.",30,99,cooldown=8,choices=[
 C("Give them the info","It was a scam. They drained some of your account.",{"money":-2500,"stats":{"mood":-8}},requires={"minMoney":2500}),
 C("Hang up","You hung up. Your bank later confirmed it was a scam.",{"stats":{"smarts":1}})])
ev("l_market_tip","A coworker swears a tiny company's stock is about to explode.",22,75,requires={"minMoney":2000},cooldown=8,choices=[
 C("Put $2,000 in","The stock tripled! You cashed out $6,000.",{"money":4000,"stats":{"mood":6}},.25,"The company went bankrupt. Your $2,000 is gone.",{"money":-2000,"stats":{"mood":-5}}),
 C("Pass","You passed. You'll never know.",None)])
# Crime echoes
ev("l_old_friend_heist","An old friend asked you to be the getaway driver for 'one easy job.'",18,50,requires={"hasCar":True},cooldown=12,weight=.5,choices=[
 C("Do it","The job went smoothly. Your cut was $12,000.",{"money":12000,"karma":-10},.55,"The police were waiting. You were arrested on the spot.",{"prison":3,"prisonFor":"armed robbery","criminalRecord":True}),
 C("Refuse","You told them you're out. They didn't call again.",{"karma":3})])
ev("l_record_job","A job interviewer asked about your criminal record. The room went quiet.",18,70,requires={"hasRecord":True},cooldown=6,effects={"stats":{"mood":-4}})
# Prison life
P=dict(prison=True)
ev("p_cellmate","Your new cellmate, {stranger}, won't stop talking about their innocence.",13,99,cooldown=4,**P,choices=[
 C("Listen","You and {stranger} became unlikely friends.",{"stats":{"mood":3},"behave":3}),
 C("Tell them to shut up","{stranger} stopped talking to you. Things are tense.",{"stress":5})])
ev("p_contraband","Someone offered to sell you a contraband phone for $300.",13,99,cooldown=4,**P,choices=[
 C("Buy it","You called home for the first time in months.",{"money":-300,"stats":{"mood":6},"behave":-5},.7,"A guard found the phone. You lost privileges and got time added.",{"money":-300,"prisonDelta":1,"behave":-20}),
 C("Report it","The guards appreciated the tip. Some inmates did not.",{"behave":10,"stats":{"health":-4}})])
ev("p_riot","A riot broke out in your block.",13,99,cooldown=6,weight=.6,**P,choices=[
 C("Stay in your cell","You barricaded yourself in and waited it out.",{"behave":5,"stress":10}),
 C("Join in","You threw a chair and felt alive for a minute. Then the guards came.",{"behave":-25,"prisonDelta":1,"stats":{"health":-6}})])
ev("p_visitor","{parent} came to visit you. They cried a little.",13,99,cooldown=3,**P,effects={"relationship":{"parent":5},"stats":{"mood":5}})
ev("p_job","You were assigned to the prison laundry. It pays 40 cents an hour.",13,99,once=True,**P,effects={"money":300,"behave":5})
ev("p_lawyer_letter","A lawyer wrote offering to appeal your case for $8,000.",18,99,cooldown=10,**P,choices=[
 C("Pay for the appeal","The appeal worked! Your sentence was cut short.",{"money":-8000,"prisonDelta":-3},.35,"The appeal was denied. That money is gone.",{"money":-8000,"stats":{"mood":-6}},requires={"minMoney":8000}),
 C("Decline","You decided not to throw good money after bad.",None)])
ev("p_bully","A gang leader demanded you pay protection.",13,99,cooldown=5,**P,choices=[
 C("Pay up","You paid $500. They leave you alone, for now.",{"money":-500}),
 C("Stand your ground","You held your ground. They respect you now.",{"stats":{"mood":4}},.5,"They jumped you in the shower block.",{"stats":{"health":-15},"behave":-5})])
# Relationships with new systems
ev("l_partner_job","{partner} got a big raise at work and wants to celebrate.",18,70,requires={"hasPartner":True},cooldown=6,effects={"stats":{"mood":4},"relationship":{"partner":4}})
ev("l_kid_pet","Your kid {child} is begging for a puppy.",30,65,requires={"hasPet":False},cooldown=8,choices=[
 C("Get a puppy","You came home with a puppy. {child} screamed with joy.",{"money":-400,"relationship":{"child":12},"stats":{"mood":5},"addPet":"dog"}),
 C("Say no","{child} sulked for a week.",{"relationship":{"child":-6}})])
for e in E:
  for c in e.get("choices",[]):
    if c.get("effects") is None:c.pop("effects",None)
json.dump({"events":E},open(sys.argv[1],"w"),indent=1,ensure_ascii=False);print(len(E))
