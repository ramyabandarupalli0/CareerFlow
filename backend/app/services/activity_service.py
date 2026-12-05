from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.activity import Activity

def get_activities(db: Session, user_id: int):
    statement = (
        select(Activity)
        .where(Activity.user_id == user_id)
        .order_by(Activity.created_at.desc())
    )

    return list(db.scalars(statement).all())