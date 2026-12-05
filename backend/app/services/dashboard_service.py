from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.application import Application
from app.models.interview import Interview

def get_dashboard_summary(db: Session, user_id: int):
    total_applications = db.scalar(
        select(func.count(Application.id))
        .where(Application.user_id == user_id)
    ) or 0

    total_interviews = db.scalar(
        select(func.count(Interview.id))
        .join(Application, Interview.application_id == Application.id)
        .where(Application.user_id == user_id)
    ) or 0

    upcoming_interviews = db.scalar(
        select(func.count(Interview.id))
        .join(Application, Interview.application_id == Application.id)
        .where(
            Application.user_id == user_id,
            Interview.scheduled_at >= datetime.now(timezone.utc),
            Interview.status == "Scheduled",
        )
    ) or 0

    total_offers = db.scalar(
        select(func.count(Application.id))
        .where(
            Application.user_id == user_id,
            Application.status == "Offer",
        )
    ) or 0

    total_rejections = db.scalar(
        select(func.count(Application.id))
        .where(
            Application.user_id == user_id,
            Application.status == "Rejected",
        )
    ) or 0

    status_results = db.execute(
        select(Application.status, func.count(Application.id))
        .where(Application.user_id == user_id)
        .group_by(Application.status)
    ).all()

    applications_by_status = {
        status: count for status, count in status_results
    }

    return {
        "total_applications": total_applications,
        "total_interviews": total_interviews,
        "upcoming_interviews": upcoming_interviews,
        "total_offers": total_offers,
        "total_rejections": total_rejections,
        "applications_by_status": applications_by_status,
    }