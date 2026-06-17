from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.crud.study import study_concept, study_subtopic, study_topic
from app.db.session import get_db
from app.schemas.study import (
    StudyConceptCreate,
    StudyConceptOut,
    StudyConceptUpdate,
    StudySubtopicCreate,
    StudySubtopicOut,
    StudySubtopicUpdate,
    StudyTopicCreate,
    StudyTopicOut,
    StudyTopicUpdate,
)

router = APIRouter(tags=["study"])


# ── Topics ────────────────────────────────────────────────────────────────────

@router.post("/study-topics", response_model=StudyTopicOut, status_code=status.HTTP_201_CREATED)
def create_topic(payload: StudyTopicCreate, db: Session = Depends(get_db)):
    return study_topic.create(db, obj_in=payload)


@router.get("/study-topics", response_model=list[StudyTopicOut])
def list_topics(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return study_topic.get_multi(db, skip=skip, limit=limit)


@router.get("/study-topics/{topic_id}", response_model=StudyTopicOut)
def get_topic(topic_id: int, db: Session = Depends(get_db)):
    obj = study_topic.get(db, topic_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="StudyTopic not found")
    return obj


@router.put("/study-topics/{topic_id}", response_model=StudyTopicOut)
def update_topic(topic_id: int, payload: StudyTopicUpdate, db: Session = Depends(get_db)):
    obj = study_topic.get(db, topic_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="StudyTopic not found")
    return study_topic.update(db, db_obj=obj, obj_in=payload)


@router.delete("/study-topics/{topic_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_topic(topic_id: int, db: Session = Depends(get_db)):
    obj = study_topic.remove(db, id=topic_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="StudyTopic not found")


# ── Subtopics ─────────────────────────────────────────────────────────────────

@router.post("/study-subtopics", response_model=StudySubtopicOut, status_code=status.HTTP_201_CREATED)
def create_subtopic(payload: StudySubtopicCreate, db: Session = Depends(get_db)):
    try:
        return study_subtopic.create(db, obj_in=payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.get("/study-subtopics", response_model=list[StudySubtopicOut])
def list_subtopics(
    topic_id: int | None = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    if topic_id is not None:
        return study_subtopic.get_by_topic(db, topic_id)
    return study_subtopic.get_multi(db, skip=skip, limit=limit)


@router.get("/study-subtopics/{subtopic_id}", response_model=StudySubtopicOut)
def get_subtopic(subtopic_id: int, db: Session = Depends(get_db)):
    obj = study_subtopic.get(db, subtopic_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="StudySubtopic not found")
    return obj


@router.put("/study-subtopics/{subtopic_id}", response_model=StudySubtopicOut)
def update_subtopic(subtopic_id: int, payload: StudySubtopicUpdate, db: Session = Depends(get_db)):
    obj = study_subtopic.get(db, subtopic_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="StudySubtopic not found")
    return study_subtopic.update(db, db_obj=obj, obj_in=payload)


@router.delete("/study-subtopics/{subtopic_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subtopic(subtopic_id: int, db: Session = Depends(get_db)):
    obj = study_subtopic.remove(db, id=subtopic_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="StudySubtopic not found")


# ── Concepts ──────────────────────────────────────────────────────────────────

@router.get("/study-concepts/random", response_model=StudyConceptOut | None)
def random_concept(topic_id: int | None = None, db: Session = Depends(get_db)):
    return study_concept.get_random(db, topic_id=topic_id)


@router.post("/study-concepts", response_model=StudyConceptOut, status_code=status.HTTP_201_CREATED)
def create_concept(payload: StudyConceptCreate, db: Session = Depends(get_db)):
    try:
        return study_concept.create(db, obj_in=payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.get("/study-concepts", response_model=list[StudyConceptOut])
def list_concepts(
    topic_id: int | None = None,
    subtopic_id: int | None = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    if topic_id is not None:
        return study_concept.get_by_topic(db, topic_id, subtopic_id=subtopic_id)
    return study_concept.get_multi(db, skip=skip, limit=limit)


@router.get("/study-concepts/{concept_id}", response_model=StudyConceptOut)
def get_concept(concept_id: int, db: Session = Depends(get_db)):
    obj = study_concept.get(db, concept_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="StudyConcept not found")
    return obj


@router.put("/study-concepts/{concept_id}", response_model=StudyConceptOut)
def update_concept(concept_id: int, payload: StudyConceptUpdate, db: Session = Depends(get_db)):
    obj = study_concept.get(db, concept_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="StudyConcept not found")
    return study_concept.update(db, db_obj=obj, obj_in=payload)


@router.delete("/study-concepts/{concept_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_concept(concept_id: int, db: Session = Depends(get_db)):
    obj = study_concept.remove(db, id=concept_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="StudyConcept not found")
