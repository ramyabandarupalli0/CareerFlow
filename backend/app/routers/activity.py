from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.activity import ActivityResponse
from app.services.activity_service import get_activities

router = APIRouter(prefix="/api/activities", tags=["Activities"])

@router.get("/", response_model=list[ActivityResponse])
def read_activities(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_activities(db, current_user.id)