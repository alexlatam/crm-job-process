from datetime import date as Date, datetime

from pydantic import BaseModel, ConfigDict

from app.models.interaction import InteractionType


class InteractionCreate(BaseModel):
    application_id: int
    type: InteractionType
    date: Date
    subject: str | None = None
    notes: str | None = None
    outcome: str | None = None


class InteractionUpdate(BaseModel):
    type: InteractionType | None = None
    date: Date | None = None
    subject: str | None = None
    notes: str | None = None
    outcome: str | None = None


class InteractionOut(BaseModel):
    id: int
    application_id: int
    type: InteractionType
    date: Date
    subject: str | None
    notes: str | None
    outcome: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
