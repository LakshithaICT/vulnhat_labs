import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import require_admin
from app.db.session import get_db
from app.models.challenge import Challenge
from app.models.submission import Submission
from app.models.user import User
from app.schemas.admin import AdminSubmissionOut, AdminUserOut, AdminUserUpdate

router = APIRouter(prefix="/admin/users", tags=["admin:users"], dependencies=[Depends(require_admin)])


@router.get("", response_model=list[AdminUserOut])
def list_users(db: Session = Depends(get_db)):
    return db.execute(select(User).order_by(User.created_at.desc())).scalars().all()


@router.patch("/{user_id}", response_model=AdminUserOut)
def update_user(user_id: uuid.UUID, payload: AdminUserUpdate, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if user.id == admin.id and payload.role == "user":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot demote yourself")

    if payload.role is not None:
        user.role = payload.role
    if payload.is_banned is not None:
        user.is_banned = payload.is_banned
    db.commit()
    db.refresh(user)
    return user


@router.get("/{user_id}/submissions", response_model=list[AdminSubmissionOut])
def get_user_submissions(user_id: uuid.UUID, db: Session = Depends(get_db)):
    rows = db.execute(
        select(Submission, Challenge)
        .join(Challenge, Challenge.id == Submission.challenge_id)
        .where(Submission.user_id == user_id)
        .order_by(Submission.created_at.desc())
    ).all()
    return [
        AdminSubmissionOut(
            id=submission.id,
            challenge_slug=challenge.slug,
            submitted_value=submission.submitted_value,
            is_correct=submission.is_correct,
            points_awarded=submission.points_awarded,
            created_at=submission.created_at,
        )
        for submission, challenge in rows
    ]
