from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.crud.reminder import reminder as crud
from app.db.session import get_db
from app.schemas.reminder import ReminderCreate, ReminderOut, ReminderUpdate

router = APIRouter(prefix="/reminders", tags=["reminders"])


@router.post("", response_model=ReminderOut, status_code=status.HTTP_201_CREATED)
def create_reminder(payload: ReminderCreate, db: Session = Depends(get_db)):
    return crud.create(db, obj_in=payload)


@router.get("", response_model=list[ReminderOut])
def list_reminders(
    skip: int = 0,
    limit: int = 100,
    done: bool | None = None,
    application_id: int | None = None,
    db: Session = Depends(get_db),
):
    return crud.get_multi_filtered(db, skip=skip, limit=limit, done=done, application_id=application_id)


@router.get("/{reminder_id}", response_model=ReminderOut)
def get_reminder(reminder_id: int, db: Session = Depends(get_db)):
    obj = crud.get(db, reminder_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reminder not found")
    return obj


@router.put("/{reminder_id}", response_model=ReminderOut)
def update_reminder(reminder_id: int, payload: ReminderUpdate, db: Session = Depends(get_db)):
    obj = crud.get(db, reminder_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reminder not found")
    return crud.update(db, db_obj=obj, obj_in=payload)


@router.delete("/{reminder_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reminder(reminder_id: int, db: Session = Depends(get_db)):
    obj = crud.remove(db, id=reminder_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reminder not found")
