from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CompanyCreate(BaseModel):
    name: str
    size: str | None = None
    location: str | None = None
    industry: str | None = None
    website: str | None = None
    notes: str | None = None


class CompanyUpdate(BaseModel):
    name: str | None = None
    size: str | None = None
    location: str | None = None
    industry: str | None = None
    website: str | None = None
    notes: str | None = None


class CompanyOut(BaseModel):
    id: int
    name: str
    size: str | None
    location: str | None
    industry: str | None
    website: str | None
    notes: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
