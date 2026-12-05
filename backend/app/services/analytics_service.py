from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.application import Application
from app.models.interview import Interview

def get_analytics_summary(db: Session, user_id: int):
    total_applications = db.scalar(
        select(func.count(Application.id))
        .where(Application.user_id == user_id)
    ) or 0

    total_interviews = db.scalar(
        select(func.count(Interview.id))
        .join(Application, Interview.application_id == Application.id)
        .where(Application.user_id == user_id)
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

    conversion_rate = (
        round((total_offers / total_applications) * 100, 2)
        if total_applications else 0.0
    )

    status_results = db.execute(
        select(Application.status, func.count(Application.id))
        .where(Application.user_id == user_id)
        .group_by(Application.status)
    ).all()

    applications_by_status = {
        status: count for status, count in status_results
    }

    monthly_results = db.execute(
        select(
            func.date_format(Application.application_date, "%Y-%m"),
            func.count(Application.id),
        )
        .where(Application.user_id == user_id)
        .group_by(func.date_format(Application.application_date, "%Y-%m"))
        .order_by(func.date_format(Application.application_date, "%Y-%m"))
    ).all()

    monthly_applications = {
        month: count for month, count in monthly_results
    }

    return {
        "total_applications": total_applications,
        "total_interviews": total_interviews,
        "total_offers": total_offers,
        "total_rejections": total_rejections,
        "conversion_rate": conversion_rate,
        "applications_by_status": applications_by_status,
        "monthly_applications": monthly_applications,
    }