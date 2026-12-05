from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_access_token
from app.database.connection import get_db
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from app.schemas.password_reset import(
    PasswordResetRequest,
    PasswordResetConfirm,
)
from app.schemas.profile import UserUpdate
from app.services.auth_services import(
    authenticate_user,
    register_user,
    update_user_profile,
)
from app.services.password_reset_service import(
    request_password_reset,
    reset_password,
)

from app.dependencies.auth import get_current_user


router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
):
    try:
        user = register_user(
            db=db,
            full_name=payload.full_name,
            email=payload.email,
            password=payload.password,
        )
        return user

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )

@router.post("/login", response_model=TokenResponse)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
):
    user = authenticate_user(
        db=db,
        email=payload.email,
        password=payload.password,
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token({
        "sub": str(user.id),
        "ver":user.token_version,})

    return TokenResponse(access_token=access_token)

@router.get("/me", response_model=UserResponse)
def get_me(
    current_user=Depends(get_current_user),
):
    return current_user

@router.patch("/me", response_model=UserResponse)
def update_me(
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        updates = payload.model_dump(exclude_unset=True)

        return update_user_profile(
            db=db,
            user=current_user,
            updates=updates,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )

@router.post("/forgot-password")
def forgot_password(
    payload: PasswordResetRequest,
    db:Session = Depends(get_db),
):
    try:
        request_password_reset(db=db,email=payload.email)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to process the request right now. Please try again later."
        )
    return{
        "message":"If an account exists for this email,an OTP has been sent."
    }

@router.post("/reset-password")
def confirm_password_reset(
    payload: PasswordResetConfirm,
    db:Session = Depends(get_db),
):
    success = reset_password(
        db=db,
        email=payload.email,
        otp=payload.otp,
        new_password=payload.new_password,
    )
    if not success:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or Expired OTP.",
        )
    return {
        "message":"Password reset successfully.Please log in with your new password."
    }