from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.crud.application import application as crud
from app.db.session import get_db
from app.models.application import ApplicationStatus
from app.schemas.application import ApplicationCreate, ApplicationOut, ApplicationUpdate, StatusUpdate

router = APIRouter(prefix="/applications", tags=["applications"])


@router.post("", response_model=ApplicationOut, status_code=status.HTTP_201_CREATED)
def create_application(payload: ApplicationCreate, db: Session = Depends(get_db)):
    try:
        return crud.create(db, obj_in=payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.get("", response_model=list[ApplicationOut])
def list_applications(
    skip: int = 0,
    limit: int = 100,
    status: ApplicationStatus | None = None,
    db: Session = Depends(get_db),
):
    return crud.get_multi(db, skip=skip, limit=limit, status=status)


@router.get("/{application_id}", response_model=ApplicationOut)
def get_application(application_id: int, db: Session = Depends(get_db)):
    obj = crud.get(db, application_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    return obj


@router.put("/{application_id}", response_model=ApplicationOut)
def update_application(application_id: int, payload: ApplicationUpdate, db: Session = Depends(get_db)):
    obj = crud.get(db, application_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    return crud.update(db, db_obj=obj, obj_in=payload)


@router.patch("/{application_id}/status", response_model=ApplicationOut)
def patch_status(application_id: int, payload: StatusUpdate, db: Session = Depends(get_db)):
    obj = crud.get(db, application_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    return crud.update_status(db, db_obj=obj, status=payload.status)


@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_application(application_id: int, db: Session = Depends(get_db)):
    obj = crud.remove(db, id=application_id)
    if not obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
