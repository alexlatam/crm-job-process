from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


# --- StudyTopic ---

class StudyTopicCreate(BaseModel):
    title: str
    description: str | None = None
    status: str = "planned"
    start_date: date | None = None
    deadline: date | None = None


class StudyTopicUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: str | None = None
    start_date: date | None = None
    deadline: date | None = None


class StudyTopicOut(BaseModel):
    id: int
    title: str
    description: str | None
    status: str
    start_date: date | None
    deadline: date | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --- StudySubtopic ---

class StudySubtopicCreate(BaseModel):
    topic_id: int
    title: str
    description: str | None = None
    status: str = "planned"
    start_date: date | None = None
    deadline: date | None = None


class StudySubtopicUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: str | None = None
    start_date: date | None = None
    deadline: date | None = None


class StudySubtopicOut(BaseModel):
    id: int
    topic_id: int
    title: str
    description: str | None
    status: str
    start_date: date | None
    deadline: date | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# --- StudyConcept ---

class StudyConceptCreate(BaseModel):
    topic_id: int
    subtopic_id: int | None = None
    term: str
    definition: str


class StudyConceptUpdate(BaseModel):
    subtopic_id: int | None = None
    term: str | None = None
    definition: str | None = None


class StudyConceptOut(BaseModel):
    id: int
    topic_id: int
    subtopic_id: int | None
    term: str
    definition: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
