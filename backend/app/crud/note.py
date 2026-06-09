from sqlalchemy import select
from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.note import Note
from app.schemas.note import NoteCreate, NoteUpdate


class CRUDNote(CRUDBase[Note, NoteCreate, NoteUpdate]):
    def create(self, db: Session, *, obj_in: NoteCreate) -> Note:
        from app.crud.application import application as app_crud

        if not app_crud.get(db, obj_in.application_id):
            raise ValueError(f"Application {obj_in.application_id} not found")
        return super().create(db, obj_in=obj_in)

    def get_by_application(
        self, db: Session, application_id: int, *, skip: int = 0, limit: int = 100
    ) -> list[Note]:
        return list(
            db.execute(
                select(Note)
                .where(Note.application_id == application_id)
                .order_by(Note.created_at.desc())
                .offset(skip)
                .limit(limit)
            )
            .scalars()
            .all()
        )


note = CRUDNote(Note)
