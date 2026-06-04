from sqlalchemy import select
from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.application import Application, ApplicationStatus
from app.schemas.application import ApplicationCreate, ApplicationUpdate


class CRUDApplication(CRUDBase[Application, ApplicationCreate, ApplicationUpdate]):
    def create(self, db: Session, *, obj_in: ApplicationCreate) -> Application:
        from app.crud.company import company as company_crud

        if not company_crud.get(db, obj_in.company_id):
            raise ValueError(f"Company {obj_in.company_id} not found")
        return super().create(db, obj_in=obj_in)

    def get_multi(
        self,
        db: Session,
        *,
        skip: int = 0,
        limit: int = 100,
        status: ApplicationStatus | None = None,
    ) -> list[Application]:
        q = select(Application)
        if status is not None:
            q = q.where(Application.status == status)
        q = q.offset(skip).limit(limit)
        return list(db.execute(q).scalars().all())

    def update_status(self, db: Session, *, db_obj: Application, status: ApplicationStatus) -> Application:
        db_obj.status = status
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj


application = CRUDApplication(Application)
