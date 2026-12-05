from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.application import Application
from app.models.company import Company
from app.models.activity import Activity

def create_application(
    db: Session,
    user_id: int,
    application_data: dict,
) -> Application:

    company = db.scalar(
        select(Company).where(
            Company.id == application_data["company_id"],
            Company.user_id == user_id,
        )
    )

    if not company:
        raise ValueError("Company not found.")

    salary_min = application_data.get("salary_min")
    salary_max = application_data.get("salary_max")

    if (
        salary_min is not None
        and salary_max is not None
        and salary_min > salary_max
    ):
        raise ValueError("Minimum salary cannot exceed maximum salary.")

    application = Application(
        user_id=user_id,
        **application_data,
    )

    db.add(application)
    db.commit()
    db.refresh(application)

    return application

def get_applications(
    db,
    user_id,
    search=None,
    status=None,
    employment_type=None,
    sort_by="created_at",
    order="desc",
):
    statement = select(Application).where(
        Application.user_id == user_id
    )

    if search:
        statement = statement.join(
            Company,
            Application.company_id == Company.id
        ).where(
            Application.job_title.ilike(f"%{search}%")
            | Company.name.ilike(f"%{search}%")
        )

    if status:
        statement = statement.where(Application.status == status)

    if employment_type:
        statement = statement.where(
            Application.employment_type == employment_type
        )

    sort_columns = {
        "created_at": Application.created_at,
        "application_date": Application.application_date,
        "job_title": Application.job_title,
        "status": Application.status,
    }

    sort_column = sort_columns.get(sort_by, Application.created_at)

    if order.lower() == "asc":
        statement = statement.order_by(sort_column.asc())
    else:
        statement = statement.order_by(sort_column.desc())

    return list(db.scalars(statement).all())

def get_application_by_id(
    db: Session,
    application_id: int,
    user_id: int,
) -> Application | None:

    statement = select(Application).where(
        Application.id == application_id,
        Application.user_id == user_id,
    )

    return db.scalar(statement)

def update_application(
    db: Session,
    application: Application,
    application_data: dict,
    user_id: int,
) -> Application:

    if "company_id" in application_data:
        company = db.scalar(
            select(Company).where(
                Company.id == application_data["company_id"],
                Company.user_id == user_id,
            )
        )

        if not company:
            raise ValueError("Company not found.")

    salary_min = application_data.get(
        "salary_min", application.salary_min
    )
    salary_max = application_data.get(
        "salary_max", application.salary_max
    )

    if (
        salary_min is not None
        and salary_max is not None
        and salary_min > salary_max
    ):
        raise ValueError("Minimum salary cannot exceed maximum salary.")

    old_status = application.status
    new_status = application_data.get("status")

    if new_status is not None and new_status != old_status:
        activity = Activity(
            user_id=user_id,
            application_id=application.id,
            activity_type="application_status_changed",
            description=f"Status changed from {old_status} to {new_status}.",
        )
        db.add(activity)

    for field, value in application_data.items():
        setattr(application, field, value)

    db.commit()
    db.refresh(application)

    return application

def delete_application(
    db: Session,
    application: Application,
) -> None:

    db.delete(application)
    db.commit()