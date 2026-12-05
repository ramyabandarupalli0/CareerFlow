from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.application import Application
from app.models.task import Task

def create_task(
    db: Session,
    user_id: int,
    task_data: dict,
) -> Task:

    application_id = task_data.get("application_id")

    if application_id is not None:
        application = db.scalar(
            select(Application).where(
                Application.id == application_id,
                Application.user_id == user_id,
            )
        )

        if not application:
            raise ValueError("Application not found.")

    task = Task(
        user_id=user_id,
        **task_data,
    )

    db.add(task)
    db.commit()
    db.refresh(task)

    return task

def get_tasks(
    db: Session,
    user_id: int,
) -> list[Task]:

    statement = (
        select(Task)
        .where(Task.user_id == user_id)
        .order_by(Task.created_at.desc())
    )

    return list(db.scalars(statement).all())

def get_task_by_id(
    db: Session,
    task_id: int,
    user_id: int,
) -> Task | None:

    statement = select(Task).where(
        Task.id == task_id,
        Task.user_id == user_id,
    )

    return db.scalar(statement)

def update_task(
    db: Session,
    task: Task,
    task_data: dict,
    user_id: int,
) -> Task:

    if "application_id" in task_data:
        application_id = task_data["application_id"]

        if application_id is not None:
            application = db.scalar(
                select(Application).where(
                    Application.id == application_id,
                    Application.user_id == user_id,
                )
            )

            if not application:
                raise ValueError("Application not found.")

    for field, value in task_data.items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)

    return task

def delete_task(
    db: Session,
    task: Task,
) -> None:

    db.delete(task)
    db.commit()