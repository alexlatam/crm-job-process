from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.decision import DecisionOutcome


class DecisionCreate(BaseModel):
    application_id: int
    outcome: DecisionOutcome
    reasons: str | None = None
    feedback: str | None = None


class DecisionUpdate(BaseModel):
    outcome: DecisionOutcome | None = None
    reasons: str | None = None
    feedback: str | None = None


class DecisionOut(BaseModel):
    id: int
    application_id: int
    outcome: DecisionOutcome
    reasons: str | None
    feedback: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
