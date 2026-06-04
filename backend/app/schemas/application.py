from datetime import date, datetime

from pydantic import BaseModel, ConfigDict

from app.models.application import ApplicationStatus


class ApplicationCreate(BaseModel):
    company_id: int
    job_title: str
    job_description: str | None = None
    tech_stack: list[str] = []
    application_date: date | None = None
    job_url: str | None = None
    application_url: str | None = None
    status: ApplicationStatus = ApplicationStatus.wishlist
    team_size: int | None = None
    team_structure: str | None = None
    salary_expectation: int | None = None


class ApplicationUpdate(BaseModel):
    job_title: str | None = None
    job_description: str | None = None
    tech_stack: list[str] | None = None
    application_date: date | None = None
    job_url: str | None = None
    application_url: str | None = None
    status: ApplicationStatus | None = None
    team_size: int | None = None
    team_structure: str | None = None
    salary_expectation: int | None = None


class StatusUpdate(BaseModel):
    status: ApplicationStatus


class ApplicationOut(BaseModel):
    id: int
    company_id: int
    job_title: str
    job_description: str | None
    tech_stack: list[str] | None
    application_date: date | None
    job_url: str | None
    application_url: str | None
    status: ApplicationStatus
    team_size: int | None
    team_structure: str | None
    salary_expectation: int | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
