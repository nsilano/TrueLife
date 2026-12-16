#!/usr/bin/env python3
"""Generates web/content/jobs.json: ~80 jobs with sector, employer type and requirement chains.
req keys: qual (list of alternatives, any one is enough), lic, exp{sector,years}, clean, fit, health.
qual alternative: {lvl, fields?} | {deg} | {skill:{name:n}}"""
import json, sys
J = []
def job(id, titles, sector, emp, salary, minAge=18, pt=False, smarts=0, charm=0, qual=None, lic=None, exp=None, clean=False, fit=0, grants=None, req_age=None):
    d = {"id": id, "titles": titles, "sector": sector, "emp": emp, "salary": salary, "minAge": minAge, "partTime": pt, "minSmarts": smarts, "minCharm": charm}
    r = {}
    if qual: r["qual"] = qual
    if lic: r["lic"] = lic
    if exp: r["exp"] = exp
    if clean: r["clean"] = True
    if fit: r["fit"] = fit
    if r: d["req"] = r
    if grants: d["grants"] = grants
    J.append(d)
HS = [{"lvl": "diploma"}]
def BA(*fields): return [{"lvl": "bachelor", "fields": list(fields)}] if fields else [{"lvl": "bachelor"}]
def EXP(sector, y): return {"sector": sector, "years": y}

# Starter jobs (teens and anyone)
job("dog_walker", ["Dog Walker"], "starter", "home", 3200, 13, True)
job("babysitter", ["Babysitter"], "starter", "home", 3800, 14, True, charm=30)
job("grocery_bagger", ["Grocery Bagger"], "starter", "store", 4900, 14, True)
job("library_page", ["Library Assistant"], "starter", "gov", 4500, 14, True, smarts=45)
job("lifeguard", ["Lifeguard"], "starter", "gov", 5200, 15, True, smarts=25, fit=40)
job("cafe_helper", ["Café Helper"], "starter", "restaurant", 5800, 15, True, charm=25)
job("tutor", ["Tutor"], "starter", "home", 7000, 16, True, smarts=65)
job("paper_route", ["Newspaper Carrier"], "starter", "media", 3000, 13, True)
# Food & retail
job("dishwasher", ["Dishwasher", "Prep Cook"], "retail", "restaurant", 22000)
job("fast_food", ["Crew Member", "Shift Lead", "Store Manager"], "retail", "restaurant", 23000)
job("cashier", ["Cashier", "Head Cashier"], "retail", "store", 24000, charm=20)
job("retail", ["Retail Associate", "Sales Lead", "Department Manager"], "retail", "store", 25000, charm=30)
job("waiter", ["Server", "Head Server"], "retail", "restaurant", 26000, charm=40)
job("barista", ["Barista", "Shift Supervisor"], "retail", "restaurant", 26000, charm=35)
job("bartender", ["Bartender", "Head Bartender"], "retail", "restaurant", 31000, 21, charm=50)
job("line_cook", ["Line Cook", "Sous Chef", "Head Chef"], "retail", "restaurant", 30000, smarts=30, qual=HS)
job("store_manager", ["Assistant Manager", "Store Manager", "Regional Manager"], "retail", "store", 48000, qual=HS, exp=EXP("retail", 3), charm=45)
job("chef", ["Chef de Partie", "Head Chef", "Executive Chef"], "retail", "restaurant", 55000, 21, qual=HS, exp=EXP("retail", 5), charm=40)
# Trades & transport
job("warehouse", ["Warehouse Worker", "Forklift Operator", "Warehouse Supervisor"], "trades", "freight", 29000)
job("delivery", ["Delivery Driver", "Route Lead"], "trades", "freight", 31000, qual=[{"lvl": "diploma"}], lic="driver")
job("landscaper", ["Landscaper", "Crew Chief"], "trades", "shop", 27000)
job("construction", ["Construction Laborer", "Foreman", "Site Supervisor"], "trades", "shop", 34000, fit=45)
job("mail_carrier", ["Mail Carrier", "Senior Carrier"], "trades", "gov", 42000, qual=HS, lic="driver")
job("mechanic", ["Auto Mechanic", "Lead Mechanic", "Shop Owner"], "trades", "shop", 40000, qual=HS)
job("electrician", ["Apprentice Electrician", "Electrician", "Master Electrician"], "trades", "shop", 41000, smarts=50, qual=HS)
job("plumber", ["Apprentice Plumber", "Plumber", "Master Plumber"], "trades", "shop", 40000, smarts=40, qual=HS)
job("truck_driver", ["Truck Driver", "Long-Haul Driver"], "trades", "freight", 52000, 21, qual=HS, lic="driver")
job("welder", ["Welder", "Lead Welder"], "trades", "shop", 46000, qual=HS, fit=45)
# Office & sales
job("receptionist", ["Receptionist", "Office Coordinator"], "office", "office", 33000, qual=HS, charm=45)
job("customer_service", ["Support Agent", "Team Lead", "Support Manager"], "office", "corporate", 34000, qual=HS, charm=35)
job("admin", ["Administrative Assistant", "Executive Assistant"], "office", "office", 38000, qual=HS, smarts=40)
job("sales_rep", ["Sales Rep", "Account Manager", "Sales Director"], "office", "corporate", 44000, qual=HS, charm=55)
job("real_estate", ["Real Estate Agent", "Senior Agent", "Broker"], "office", "realty", 45000, qual=HS, charm=60)
job("hr", ["HR Coordinator", "HR Manager", "HR Director"], "office", "corporate", 54000, qual=BA(), charm=50)
job("marketing", ["Marketing Associate", "Marketing Manager", "Marketing Director"], "office", "corporate", 52000, smarts=50, charm=55, qual=BA())
job("office_manager", ["Office Manager", "Operations Manager"], "office", "office", 58000, qual=HS, exp=EXP("office", 4), smarts=50)
# Finance
job("bank_teller", ["Bank Teller", "Head Teller"], "finance", "bank", 36000, smarts=45, charm=40, qual=HS)
job("accountant", ["Junior Accountant", "Accountant", "Senior Accountant"], "finance", "office", 58000, smarts=60, qual=BA("Accounting", "Business", "Economics"))
job("auditor", ["Internal Auditor", "Senior Auditor"], "finance", "corporate", 66000, smarts=62, qual=BA("Accounting", "Economics"))
job("financial_advisor", ["Financial Advisor", "Senior Advisor"], "finance", "bank", 54000, smarts=55, charm=55, qual=BA("Business", "Economics", "Accounting"))
job("stockbroker", ["Junior Broker", "Stockbroker", "Senior Broker"], "finance", "bank", 76000, smarts=65, charm=50, qual=BA("Business", "Economics"))
job("banker", ["Loan Officer", "Banker", "Branch Manager"], "finance", "bank", 54000, smarts=55, qual=BA("Business", "Economics", "Accounting"))
job("exec", ["Business Manager", "Director", "Vice President", "Executive"], "finance", "corporate", 110000, 25, smarts=65, charm=60, qual=[{"deg": "mba"}], exp=EXP("finance", 3))
# Technology
job("it_support", ["IT Support", "Systems Admin"], "tech", "tech", 45000, smarts=50, qual=[{"lvl": "associate"}, {"skill": {"coding": 30}}])
job("software_dev", ["Junior Developer", "Developer", "Senior Developer", "Staff Engineer"], "tech", "tech", 82000, smarts=68, qual=[{"lvl": "bachelor", "fields": ["Computer Science", "Engineering"]}, {"skill": {"coding": 65}}])
job("data_analyst", ["Data Analyst", "Senior Analyst"], "tech", "tech", 70000, smarts=65, qual=BA("Computer Science", "Economics", "Engineering", "Accounting"))
job("security_eng", ["Security Analyst", "Security Engineer"], "tech", "tech", 90000, smarts=72, qual=BA("Computer Science"))
job("civil_engineer", ["Junior Engineer", "Engineer", "Senior Engineer"], "tech", "corporate", 74000, smarts=68, qual=BA("Engineering"))
job("web_designer", ["Web Designer", "Lead Designer"], "tech", "studio", 52000, smarts=45, qual=[{"lvl": "associate"}, {"lvl": "bachelor", "fields": ["Fine Arts", "Computer Science"]}, {"skill": {"coding": 40, "art": 30}}])
# Medical
job("cna", ["Nursing Assistant", "Senior Aide"], "medical", "hospital", 31000, qual=HS)
job("emt", ["EMT", "Paramedic"], "medical", "hospital", 38000, smarts=40, qual=HS, fit=40)
job("pharmacy_tech", ["Pharmacy Technician", "Lead Technician"], "medical", "clinic", 36000, qual=HS, smarts=45)
job("lab_tech", ["Lab Technician", "Lab Supervisor"], "medical", "hospital", 50000, smarts=60, qual=BA("Biology", "Chemistry"))
job("dental_hygienist", ["Dental Hygienist", "Lead Hygienist"], "medical", "clinic", 62000, smarts=55, qual=[{"lvl": "associate"}, {"lvl": "bachelor", "fields": ["Biology", "Nursing"]}])
job("nurse", ["Nurse", "Charge Nurse", "Nurse Manager"], "medical", "hospital", 68000, smarts=58, qual=[{"deg": "rn"}, {"lvl": "bachelor", "fields": ["Nursing"]}])
job("physio", ["Jr. Physical Therapist", "Physical Therapist"], "medical", "clinic", 57000, smarts=65, qual=[{"lvl": "master", "fields": ["Biology", "Nursing"]}])
job("pharmacist", ["Pharmacist", "Lead Pharmacist"], "medical", "clinic", 128000, smarts=70, qual=[{"deg": "pharmd"}])
job("dentist", ["Dentist", "Practice Owner"], "medical", "clinic", 150000, smarts=70, qual=[{"deg": "dds"}])
job("resident", ["Resident Physician"], "medical", "hospital", 62000, smarts=75, qual=[{"deg": "md"}], grants={"lic": "medical", "years": 3, "text": "You finished your residency and earned your medical license!"})
job("family_doc", ["Family Physician", "Senior Physician"], "medical", "hospital", 190000, smarts=70, lic="medical")
job("surgeon", ["Surgeon", "Chief Surgeon"], "medical", "hospital", 280000, smarts=80, lic="medical", exp=EXP("medical", 6))
job("plastic_surgeon", ["Plastic Surgeon", "Celebrity Surgeon"], "medical", "hospital", 340000, smarts=85, charm=50, lic="medical", exp=EXP("medical", 8))
# Legal
job("legal_secretary", ["Legal Secretary", "Office Paralegal"], "legal", "lawfirm", 40000, qual=HS, smarts=45)
job("paralegal", ["Paralegal", "Senior Paralegal"], "legal", "lawfirm", 52000, smarts=65, qual=[{"lvl": "associate"}, {"lvl": "bachelor", "fields": ["Law & Policy", "Criminal Justice"]}])
job("law_clerk", ["Law Clerk"], "legal", "lawfirm", 54000, smarts=68, qual=[{"deg": "jd"}])
job("attorney", ["Associate Attorney", "Senior Attorney", "Partner"], "legal", "lawfirm", 120000, smarts=72, charm=45, lic="law")
job("public_defender", ["Public Defender", "Chief Defender"], "legal", "court", 78000, smarts=70, lic="law")
job("prosecutor", ["Prosecutor", "District Attorney"], "legal", "court", 98000, smarts=72, lic="law", exp=EXP("legal", 2))
job("judge", ["Judge", "Chief Judge"], "legal", "court", 175000, 35, smarts=78, lic="law", exp=EXP("legal", 10))
# Education
job("teaching_asst", ["Teaching Assistant", "Classroom Aide"], "education", "school", 28000, qual=[{"lvl": "associate"}], charm=35)
job("teacher", ["Student Teacher", "Teacher", "Lead Teacher"], "education", "school", 46000, smarts=55, charm=45, qual=BA("Education"))
job("professor", ["Lecturer", "Professor", "Department Chair"], "education", "campus", 88000, 26, smarts=75, qual=[{"lvl": "master"}])
job("principal", ["Vice Principal", "Principal"], "education", "school", 82000, 28, smarts=60, charm=55, qual=[{"lvl": "master"}], exp=EXP("education", 6))
# Public service
job("police", ["Police Officer", "Detective", "Police Captain"], "public", "police", 52000, 21, smarts=45, qual=HS, clean=True, fit=40)
job("firefighter", ["Firefighter", "Fire Captain"], "public", "fire", 50000, smarts=40, qual=HS, clean=True, fit=55)
job("soldier", ["Soldier", "Sergeant", "Officer"], "public", "military", 36000, smarts=35, qual=HS, fit=50)
job("park_ranger", ["Park Ranger", "Senior Ranger"], "public", "gov", 41000, qual=HS, fit=40)
job("city_clerk", ["City Clerk", "City Administrator"], "public", "gov", 48000, qual=[{"lvl": "associate"}, {"lvl": "bachelor"}], smarts=50)
job("councilor", ["City Councilor", "Mayor"], "public", "gov", 62000, 25, charm=65, smarts=55, qual=BA(), clean=True)
# Arts & media
job("street_musician", ["Street Musician", "Session Player", "Touring Musician"], "arts", "gov", 15000, 16, qual=[{"skill": {"music": 25}}], charm=35)
job("writer", ["Freelance Writer", "Author"], "arts", "media", 28000, qual=[{"skill": {"writing": 30}}])
job("reporter", ["Staff Reporter", "Senior Reporter", "Editor"], "arts", "media", 44000, smarts=55, charm=50, qual=BA("Journalism"))
job("photographer", ["Photographer", "Studio Photographer"], "arts", "studio", 36000, qual=HS, charm=35)
job("graphic_designer", ["Junior Designer", "Designer", "Art Director"], "arts", "studio", 48000, smarts=45, qual=[{"lvl": "bachelor", "fields": ["Fine Arts", "Computer Science"]}, {"skill": {"art": 50}}])
job("actor", ["Extra", "Working Actor", "Lead Actor"], "arts", "studio", 24000, 16, charm=60)
job("fitness", ["Fitness Instructor", "Personal Trainer", "Gym Manager"], "arts", "gym", 34000, charm=45, qual=HS, fit=55)
job("pilot", ["First Officer", "Captain"], "trades", "airline", 95000, 23, smarts=72, qual=BA(), lic="pilot")
ids = [j["id"] for j in J]; assert len(ids) == len(set(ids)), "duplicate job id"
for j in J:
    assert j["sector"] in ("starter","retail","trades","office","finance","tech","medical","legal","education","public","arts"), j
json.dump({"jobs": J}, open(sys.argv[1] if len(sys.argv) > 1 else "content/jobs.json", "w"), indent=1, ensure_ascii=False)
print(len(J), "jobs")
