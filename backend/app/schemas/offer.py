from datetime import datetime

from pydantic import BaseModel, ConfigDict


class OfferCreate(BaseModel):
    application_id: int
    base_salary: int | None = None
    bonus: int | None = None
    equity: str | None = None
    benefits: list[str] = []
    currency: str | None = "USD"
    notes: str | None = None


class OfferUpdate(BaseModel):
    base_salary: int | None = None
    bonus: int | None = None
    equity: str | None = None
    benefits: list[str] | None = None
    currency: str | None = None
    notes: str | None = None


class OfferOut(BaseModel):
    id: int
    application_id: int
    base_salary: int | None
    bonus: int | None
    equity: str | None
    benefits: list[str] | None
    currency: str | None
    notes: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
