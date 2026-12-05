from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.interview import (
    InterviewCreate,
    InterviewUpdate,
    InterviewResponse,
)
from app.services.interview_services import (
    create_interview,
    get_interviews,
    get_interview_by_id,
    update_interview,
    delete_interview,
)

router = APIRouter(
    prefix="/api/interviews",
    tags=["Interviews"],
)

@router.post(
    "/",
    response_model=InterviewResponse,
    status_code=status.HTTP_201_CREATED,
)
def create(
    payload: InterviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_interview(
            db,
            current_user.id,
            payload.model_dump(),
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

@router.get("/", response_model=list[InterviewResponse])
def read_all(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_interviews(db, current_user.id)

@router.get("/{interview_id}", response_model=InterviewResponse)
def read_one(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    interview = get_interview_by_id(
        db, interview_id, current_user.id
    )

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found.",
        )

    return interview

@router.patch("/{interview_id}", response_model=InterviewResponse)
def update(
    interview_id: int,
    payload: InterviewUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    interview = get_interview_by_id(
        db, interview_id, current_user.id
    )

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found.",
        )

    updates = payload.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided for update.",
        )

    return update_interview(db, interview, updates)

@router.delete("/{interview_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    interview = get_interview_by_id(
        db, interview_id, current_user.id
    )

    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found.",
        )

    delete_interview(db, interview)

    return Response(status_code=status.HTTP_204_NO_CONTENT)