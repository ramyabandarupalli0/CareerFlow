import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models.user import User
from app.models.password_reset_otp import PasswordResetOTP
from app.services.auth_services import get_user_by_email
from app.services.email_services import send_password_reset_otp

OTP_EXPIRY_MINUTES = 5
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60
OTP_MAX_REQUESTS_PER_HOUR = 3

def generate_otp() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"

def hash_otp(otp: str) -> str:
    return hmac.new(
        settings.secret_key.encode(),
        otp.encode(),
        hashlib.sha256
    ).hexdigest()

def is_otp_expired(expires_at: datetime) -> bool:
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    return datetime.now(timezone.utc) >= expires_at

def request_password_reset(db: Session, email: str) -> None:
    user = get_user_by_email(db, email)

    if not user or not user.is_active:
        return

    now = datetime.now(timezone.utc)
    one_hour_ago = now - timedelta(hours=1)

    recent_otps = db.scalars(
        select(PasswordResetOTP)
        .where(
            PasswordResetOTP.user_id == user.id,
            PasswordResetOTP.created_at >= one_hour_ago
        )
        .order_by(PasswordResetOTP.created_at.desc())
    ).all()

    if recent_otps:
        latest = recent_otps[0].created_at

        if latest.tzinfo is None:
            latest = latest.replace(tzinfo=timezone.utc)

        if (now - latest).total_seconds() < OTP_RESEND_COOLDOWN_SECONDS:
            return

        if len(recent_otps) >= OTP_MAX_REQUESTS_PER_HOUR:
            return

    # Invalidate previous unused OTPs.
    db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id,
        PasswordResetOTP.is_used.is_(False)
    ).update(
        {"is_used": True},
        synchronize_session=False
    )

    otp = generate_otp()

    otp_record = PasswordResetOTP(
        user_id=user.id,
        otp_hash=hash_otp(otp),
        expires_at=now + timedelta(minutes=OTP_EXPIRY_MINUTES),
    )

    db.add(otp_record)
    db.commit()

    try:
        send_password_reset_otp(user.email, otp)
    except Exception:
        otp_record.is_used = True
        db.commit()
        raise

def reset_password(
    db: Session,
    email: str,
    otp: str,
    new_password: str
) -> bool:
    user = get_user_by_email(db, email)

    if not user or not user.is_active:
        return False

    otp_record = db.scalar(
        select(PasswordResetOTP)
        .where(
            PasswordResetOTP.user_id == user.id,
            PasswordResetOTP.is_used.is_(False)
        )
        .order_by(PasswordResetOTP.created_at.desc())
    )

    if not otp_record:
        return False

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        otp_record.is_used = True
        db.commit()
        return False

    if is_otp_expired(otp_record.expires_at):
        otp_record.is_used = True
        db.commit()
        return False

    otp_record.attempts += 1

    if not hmac.compare_digest(
        otp_record.otp_hash,
        hash_otp(otp)
    ):
        if otp_record.attempts >= OTP_MAX_ATTEMPTS:
            otp_record.is_used = True

        db.commit()
        return False

    user.hashed_password = hash_password(new_password)
    user.token_version += 1
    otp_record.is_used = True

    db.commit()

    return True
