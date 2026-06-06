from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.decision import Decision
from app.schemas.decision import DecisionCreate, DecisionUpdate


class CRUDDecision(CRUDBase[Decision, DecisionCreate, DecisionUpdate]):
    def create(self, db: Session, *, obj_in: DecisionCreate) -> Decision:
        from app.crud.application import application as app_crud

        if not app_crud.get(db, obj_in.application_id):
            raise ValueError(f"Application {obj_in.application_id} not found")
        try:
            return super().create(db, obj_in=obj_in)
        except IntegrityError:
            db.rollback()
            raise


decision = CRUDDecision(Decision)
