from datetime import datetime

from pydantic import BaseModel, ConfigDict


class NoteCreate(BaseModel):
    application_id: int
    content: str


class NoteUpdate(BaseModel):
    content: str | None = None


class NoteOut(BaseModel):
    id: int
    application_id: int
    content: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
