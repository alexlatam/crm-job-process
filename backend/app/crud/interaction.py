from sqlalchemy import select
from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.interaction import Interaction
from app.schemas.interaction import InteractionCreate, InteractionUpdate


class CRUDInteraction(CRUDBase[Interaction, InteractionCreate, InteractionUpdate]):
    def create(self, db: Session, *, obj_in: InteractionCreate) -> Interaction:
        from app.crud.application import application as app_crud

        if not app_crud.get(db, obj_in.application_id):
            raise ValueError(f"Application {obj_in.application_id} not found")
        return super().create(db, obj_in=obj_in)

    def get_by_application(
        self, db: Session, application_id: int, *, skip: int = 0, limit: int = 100
    ) -> list[Interaction]:
        return list(
            db.execute(
                select(Interaction)
                .where(Interaction.application_id == application_id)
                .offset(skip)
                .limit(limit)
            )
            .scalars()
            .all()
        )


interaction = CRUDInteraction(Interaction)
