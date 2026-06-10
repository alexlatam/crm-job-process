"""Seed demo data. Run: python scripts/seed.py (from backend/ dir, with DB running)."""
import datetime
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.db.session import SessionLocal
from app.models.company import Company
from app.models.application import Application, ApplicationStatus
from app.models.interaction import Interaction, InteractionType
from app.models.reminder import Reminder
from app.models.note import Note

db = SessionLocal()

print("Seeding demo data...")

companies_data = [
    {"name": "Stripe", "industry": "Fintech", "location": "San Francisco", "size": "large", "website": "https://stripe.com"},
    {"name": "Linear", "industry": "SaaS", "location": "Remote", "size": "small", "website": "https://linear.app"},
    {"name": "Vercel", "industry": "Cloud", "location": "Remote", "size": "medium", "website": "https://vercel.com"},
    {"name": "Turso", "industry": "Database", "location": "Remote", "size": "startup", "website": "https://turso.tech"},
]

created_companies = []
for c in companies_data:
    co = Company(**c)
    db.add(co)
    db.flush()
    created_companies.append(co)

apps_data = [
    {"company": 0, "job_title": "Senior Backend Engineer", "status": ApplicationStatus.interview,
     "tech_stack": ["Python", "FastAPI", "PostgreSQL"], "salary_expectation": 130000,
     "application_date": datetime.date(2026, 6, 1)},
    {"company": 1, "job_title": "Staff Software Engineer", "status": ApplicationStatus.applied,
     "tech_stack": ["TypeScript", "React", "Go"], "salary_expectation": 150000,
     "application_date": datetime.date(2026, 6, 5)},
    {"company": 2, "job_title": "Platform Engineer", "status": ApplicationStatus.screening,
     "tech_stack": ["Next.js", "Rust", "K8s"], "salary_expectation": 140000,
     "application_date": datetime.date(2026, 6, 8)},
    {"company": 3, "job_title": "Backend Engineer", "status": ApplicationStatus.wishlist,
     "tech_stack": ["Rust", "SQLite"], "salary_expectation": 120000,
     "application_date": None},
]

created_apps = []
for a in apps_data:
    app = Application(
        company_id=created_companies[a["company"]].id,
        job_title=a["job_title"],
        status=a["status"],
        tech_stack=a["tech_stack"],
        salary_expectation=a["salary_expectation"],
        application_date=a["application_date"],
    )
    db.add(app)
    db.flush()
    created_apps.append(app)

# Interactions for first app
interactions = [
    Interaction(application_id=created_apps[0].id, type=InteractionType.email,
                date=datetime.date(2026, 6, 2), subject="Application received",
                notes="Auto-reply confirming receipt"),
    Interaction(application_id=created_apps[0].id, type=InteractionType.call,
                date=datetime.date(2026, 6, 10), subject="HR Screening",
                notes="30 min call with recruiter. Good vibes.", outcome="Passed to technical round"),
    Interaction(application_id=created_apps[0].id, type=InteractionType.interview,
                date=datetime.date(2026, 6, 14), subject="Technical Interview Round 1",
                notes="System design + coding. Went well.", outcome="Pending round 2"),
]
for i in interactions:
    db.add(i)

# Reminders
reminders = [
    Reminder(application_id=created_apps[0].id, due_date=datetime.date(2026, 6, 20),
              description="Follow up with Stripe recruiter if no news"),
    Reminder(application_id=created_apps[1].id, due_date=datetime.date(2026, 6, 18),
              description="Send thank-you note to Linear hiring manager"),
    Reminder(application_id=None, due_date=datetime.date(2026, 6, 17),
              description="Update GitHub profile and pin recent projects"),
]
for r in reminders:
    db.add(r)

# Notes
notes = [
    Note(application_id=created_apps[0].id, content="Stripe engineering blog is excellent — read before next round."),
    Note(application_id=created_apps[0].id, content="Interviewer mentioned they're scaling payments infra in LATAM."),
    Note(application_id=created_apps[2].id, content="Vercel uses Turborepo internally. Brush up on monorepo concepts."),
]
for n in notes:
    db.add(n)

db.commit()
print(f"Done! Created {len(created_companies)} companies, {len(created_apps)} applications, "
      f"{len(interactions)} interactions, {len(reminders)} reminders, {len(notes)} notes.")
db.close()
