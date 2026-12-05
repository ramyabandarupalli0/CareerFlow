from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.core.security import hash_password, verify_password
from app.models.user import User

def get_user_by_email(db: Session, email: str) -> User | None:
    statement = select(User).where(User.email == email)
    return db.scalar(statement)

def register_user(
    db: Session,
    full_name: str,
    email: str,
    password: str
) -> User:
    existing_user = get_user_by_email(db, email)

    if existing_user:
        raise ValueError("Email is already registered.")

    user = User(
        full_name=full_name,
        email=email,
        hashed_password=hash_password(password)
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user

def authenticate_user(
    db: Session,
    email: str,
    password: str
) -> User | None:
    user = get_user_by_email(db, email)

    if not user or not verify_password(password, user.hashed_password):
        return None

    if not user.is_active:
        return None

    return user

def update_user_profile(
    db: Session,
    user: User,
    updates: dict,
) -> User:
    if "full_name" in updates:
        full_name = updates["full_name"].strip()

        if len(full_name) < 2:
            raise ValueError("Full name must contain at least 2 characters.")

        user.full_name = full_name

    if "email" in updates:
        email = str(updates["email"]).strip().lower()

        existing_user = get_user_by_email(db, email)

        if existing_user and existing_user.id != user.id:
            raise ValueError("Email is already registered.")

        user.email = email

    try:
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError:
        db.rollback()
        raise ValueError("Email is already registered.")
    except Exception:
        db.rollback()
        raise
