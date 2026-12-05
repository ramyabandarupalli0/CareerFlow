from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.company import Company

def create_company(
    db: Session,
    user_id: int,
    company_data: dict,
) -> Company:
    company = Company(
        user_id=user_id,
        **company_data,
    )

    db.add(company)
    db.commit()
    db.refresh(company)

    return company

def get_companies(
    db: Session,
    user_id: int,
) -> list[Company]:
    statement = (
        select(Company)
        .where(Company.user_id == user_id)
        .order_by(Company.name)
    )

    return list(db.scalars(statement).all())

def get_company_by_id(
    db: Session,
    company_id: int,
    user_id: int,
) -> Company | None:
    statement = select(Company).where(
        Company.id == company_id,
        Company.user_id == user_id,
    )

    return db.scalar(statement)

def update_company(
    db: Session,
    company: Company,
    company_data: dict,
) -> Company:
    for field, value in company_data.items():
        setattr(company, field, value)

    db.commit()
    db.refresh(company)

    return company

def delete_company(
    db: Session,
    company: Company,
) -> None:
    db.delete(company)
    db.commit()