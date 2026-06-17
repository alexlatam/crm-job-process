import datetime
from typing import Any

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.routes import applications, companies, decisions, interactions, notes, offers, reminders, study
from app.db.session import get_db
from app.models.application import Application, ApplicationStatus
from app.models.reminder import Reminder

app = FastAPI(
    title="CRM Jobs",
    description="Job application tracker API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(companies.router)
app.include_router(applications.router)
app.include_router(interactions.router)
app.include_router(offers.router)
app.include_router(decisions.router)
app.include_router(reminders.router)
app.include_router(notes.router)
app.include_router(study.router)


@app.get("/health", tags=["system"])
def health() -> dict:
    return {"status": "ok"}


@app.get("/stats", tags=["system"])
def stats(db: Session = Depends(get_db)) -> dict[str, Any]:
    rows = db.execute(
        select(Application.status, func.count()).group_by(Application.status)
    ).all()
    by_status: dict[str, int] = {s.value: 0 for s in ApplicationStatus}
    for row_status, count in rows:
        by_status[row_status] = count

    today = datetime.date.today()
    week_ahead = today + datetime.timedelta(days=7)

    upcoming = db.execute(
        select(func.count()).where(
            Reminder.done.is_(False),
            Reminder.due_date >= today,
            Reminder.due_date <= week_ahead,
        )
    ).scalar() or 0

    overdue = db.execute(
        select(func.count()).where(
            Reminder.done.is_(False),
            Reminder.due_date < today,
        )
    ).scalar() or 0

    return {
        "total_applications": sum(by_status.values()),
        "by_status": by_status,
        "upcoming_reminders": upcoming,
        "overdue_reminders": overdue,
    }
