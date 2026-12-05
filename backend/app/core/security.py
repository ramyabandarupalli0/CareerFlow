from pwdlib import PasswordHash
import jwt
from app.core.config import settings
from datetime import datetime,timedelta,timezone

password_hash = PasswordHash.recommended()

def hash_password(password: str) -> str:
    """Hash a plain-text password."""
    return password_hash.hash(password)

def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    
    return password_hash.verify(plain_password, hashed_password)

def create_access_token(data:dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(
        minutes = settings.access_token_expire_minutes
    )
    to_encode.update({"exp":expire})
    return jwt.encode(
        to_encode,
        settings.secret_key,
        algorithm="HS256"
    )

def decode_access_token(token: str) -> dict:
    return jwt.decode(
        token,
        settings.secret_key,
        algorithms=["HS256"]
    )