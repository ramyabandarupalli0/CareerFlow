from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.application import Application
from app.models.interview import Interview

def create_interview(
    db: Session,
    user_id: int,
    interview_data: dict,
) -> Interview:

    application = db.scalar(
        select(Application).where(
            Application.id == interview_data["application_id"],
            Application.user_id == user_id,
        )
    )

    if not application:
        raise ValueError("Application not found.")

    interview = Interview(
        **interview_data
    )

    db.add(interview)
    db.commit()
    db.refresh(interview)

    return interview

def get_interviews(
    db: Session,
    user_id: int,
) -> list[Interview]:

    statement = (
        select(Interview)
        .join(Application)
        .where(Application.user_id == user_id)
        .order_by(Interview.scheduled_at.asc())
    )

    return list(db.scalars(statement).all())

def get_interview_by_id(
    db: Session,
    interview_id: int,
    user_id: int,
) -> Interview | None:

    statement = (
        select(Interview)
        .join(Application)
        .where(
            Interview.id == interview_id,
            Application.user_id == user_id,
        )
    )

    return db.scalar(statement)

def update_interview(
    db: Session,
    interview: Interview,
    interview_data: dict,
) -> Interview:

    for field, value in interview_data.items():
        setattr(interview, field, value)

    db.commit()
    db.refresh(interview)

    return interview

def delete_interview(
    db: Session,
    interview: Interview,
) -> None:

    db.delete(interview)
    db.commit()