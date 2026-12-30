import json,sys
D=sys.argv[1]
def load(n):return json.load(open(f"{D}/{n}"))
def dump(n,d):json.dump(d,open(f"{D}/{n}","w"),indent=1,ensure_ascii=False)
remove={"s_heart","s_diabetes","s_cancer","s_pneumonia","a_blood_pressure","s_arthritis","a_depression","a_moved_out"}
car={"a_car_trouble","a_speeding","a_road_rage","a_accident"}
for n in ["events_child.json","events_teen.json","events_adult.json","events_senior.json"]:
  d=load(n);ev=[e for e in d["events"] if e["id"] not in remove]
  for e in ev:
    if e["id"] in car:e.setdefault("requires",{})["hasCar"]=True
    if e["id"]=="t_drivers_test":
      e.setdefault("requires",{})["license"]=False
      e["choices"][0]["effects"]["license"]=True
  d["events"]=ev;dump(n,d);print(n,len(ev))
# v2 follow-ups: tie old events to the new home/car/pet systems.
def edit(n,i,f):
  d=load(n)
  for e in d["events"]:
    if e["id"]==i:f(e)
  dump(n,d)
def house(e):
  e["requires"]={"minMoney":30000,"home":"rent"}
  e["text"]="You found a cozy little starter home for sale."
  c=e["choices"][0];c["text"]="Buy it ($30,000 down)";c["result"]="You bought your first home! The mortgage is yours now too."
  c["effects"]={"money":-30000,"stats":{"mood":8},"buyHome":{"type":"starter","down":30000}}
def puppy(e):
  c=e["choices"][0];c["result"]="You begged until your parents caved. You have a puppy!";c["effects"]["addPet"]="dog"
edit("events_adult.json","a_roommate",lambda e:e.setdefault("requires",{}).update(home="rent"))
edit("events_adult.json","a_neighbor_dispute",lambda e:e.setdefault("requires",{}).update(hasCar=True))
edit("events_adult.json","a_house",house)
edit("events_child.json","c_pet_puppy",puppy)
