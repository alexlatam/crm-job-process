from sqlalchemy import select
from sqlalchemy.orm import Session

from app.crud.base import CRUDBase
from app.models.reminder import Reminder
from app.schemas.reminder import ReminderCreate, ReminderUpdate


class CRUDReminder(CRUDBase[Reminder, ReminderCreate, ReminderUpdate]):
    def get_multi_filtered(
        self,
        db: Session,
        *,
        skip: int = 0,
        limit: int = 100,
        done: bool | None = None,
        application_id: int | None = None,
    ) -> list[Reminder]:
        q = select(Reminder)
        if done is not None:
            q = q.where(Reminder.done == done)
        if application_id is not None:
            q = q.where(Reminder.application_id == application_id)
        q = q.order_by(Reminder.due_date).offset(skip).limit(limit)
        return list(db.execute(q).scalars().all())


reminder = CRUDReminder(Reminder)
