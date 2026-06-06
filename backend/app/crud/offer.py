from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.offer import Offer
from app.schemas.offer import OfferCreate, OfferUpdate


class CRUDOffer(CRUDBase[Offer, OfferCreate, OfferUpdate]):
    def create(self, db: Session, *, obj_in: OfferCreate) -> Offer:
        from app.crud.application import application as app_crud

        if not app_crud.get(db, obj_in.application_id):
            raise ValueError(f"Application {obj_in.application_id} not found")
        try:
            return super().create(db, obj_in=obj_in)
        except IntegrityError:
            db.rollback()
            raise

    def get_by_application(
        self, db: Session, application_id: int
    ) -> list[Offer]:
        return list(
            db.execute(select(Offer).where(Offer.application_id == application_id))
            .scalars()
            .all()
        )


offer = CRUDOffer(Offer)
