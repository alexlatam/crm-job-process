from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.company import Company
from app.schemas.company import CompanyCreate, CompanyUpdate


class CRUDCompany(CRUDBase[Company, CompanyCreate, CompanyUpdate]):
    def create(self, db: Session, *, obj_in: CompanyCreate) -> Company:
        try:
            return super().create(db, obj_in=obj_in)
        except IntegrityError:
            db.rollback()
            raise


company = CRUDCompany(Company)
