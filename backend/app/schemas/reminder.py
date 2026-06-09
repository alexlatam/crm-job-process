from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class ReminderCreate(BaseModel):
    application_id: int | None = None
    due_date: date
    description: str
    done: bool = False


class ReminderUpdate(BaseModel):
    application_id: int | None = None
    due_date: date | None = None
    description: str | None = None
    done: bool | None = None


class ReminderOut(BaseModel):
    id: int
    application_id: int | None
    due_date: date
    description: str
    done: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
