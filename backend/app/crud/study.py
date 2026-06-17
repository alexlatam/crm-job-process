import random

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.study import StudyConcept, StudySubtopic, StudyTopic
from app.schemas.study import (
    StudyConceptCreate,
    StudyConceptUpdate,
    StudySubtopicCreate,
    StudySubtopicUpdate,
    StudyTopicCreate,
    StudyTopicUpdate,
)


class CRUDStudyTopic(CRUDBase[StudyTopic, StudyTopicCreate, StudyTopicUpdate]):
    pass


class CRUDStudySubtopic(CRUDBase[StudySubtopic, StudySubtopicCreate, StudySubtopicUpdate]):
    def create(self, db: Session, *, obj_in: StudySubtopicCreate) -> StudySubtopic:
        if not study_topic.get(db, obj_in.topic_id):
            raise ValueError(f"StudyTopic {obj_in.topic_id} not found")
        return super().create(db, obj_in=obj_in)

    def get_by_topic(self, db: Session, topic_id: int) -> list[StudySubtopic]:
        return list(
            db.execute(
                select(StudySubtopic)
                .where(StudySubtopic.topic_id == topic_id)
                .order_by(StudySubtopic.created_at)
            )
            .scalars()
            .all()
        )


class CRUDStudyConcept(CRUDBase[StudyConcept, StudyConceptCreate, StudyConceptUpdate]):
    def create(self, db: Session, *, obj_in: StudyConceptCreate) -> StudyConcept:
        if not study_topic.get(db, obj_in.topic_id):
            raise ValueError(f"StudyTopic {obj_in.topic_id} not found")
        if obj_in.subtopic_id and not study_subtopic.get(db, obj_in.subtopic_id):
            raise ValueError(f"StudySubtopic {obj_in.subtopic_id} not found")
        return super().create(db, obj_in=obj_in)

    def get_by_topic(
        self, db: Session, topic_id: int, subtopic_id: int | None = None
    ) -> list[StudyConcept]:
        q = select(StudyConcept).where(StudyConcept.topic_id == topic_id)
        if subtopic_id is not None:
            q = q.where(StudyConcept.subtopic_id == subtopic_id)
        return list(db.execute(q.order_by(StudyConcept.created_at)).scalars().all())

    def get_random(self, db: Session, topic_id: int | None = None) -> StudyConcept | None:
        q = select(StudyConcept)
        if topic_id is not None:
            q = q.where(StudyConcept.topic_id == topic_id)
        count = db.execute(select(func.count()).select_from(q.subquery())).scalar() or 0
        if count == 0:
            return None
        offset = random.randint(0, count - 1)
        return db.execute(q.offset(offset).limit(1)).scalars().first()


study_topic = CRUDStudyTopic(StudyTopic)
study_subtopic = CRUDStudySubtopic(StudySubtopic)
study_concept = CRUDStudyConcept(StudyConcept)
