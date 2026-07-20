import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import get_current_user, get_current_user_optional
from app.db.session import get_db
from app.models.submission import Submission
from app.models.user import User
from app.models.writeup import Writeup
from app.schemas.misc import WriteupCreate, WriteupOut

router = APIRouter(prefix="/writeups", tags=["writeups"])


@router.post("", response_model=WriteupOut, status_code=status.HTTP_201_CREATED)
def create_or_update_writeup(payload: WriteupCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    solved = db.execute(
        select(Submission).where(
            Submission.user_id == user.id, Submission.challenge_id == payload.challenge_id, Submission.is_correct.is_(True)
        )
    ).scalars().first()
    if not solved:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Solve the challenge before submitting a writeup")

    writeup = db.execute(
        select(Writeup).where(Writeup.user_id == user.id, Writeup.challenge_id == payload.challenge_id)
    ).scalars().one_or_none()
    if writeup is None:
        writeup = Writeup(user_id=user.id, challenge_id=payload.challenge_id)
        db.add(writeup)

    writeup.content_md = payload.content_md
    writeup.is_published = payload.is_published
    db.commit()
    db.refresh(writeup)
    return writeup


@router.get("", response_model=list[WriteupOut])
def list_writeups(
    challenge_id: uuid.UUID = Query(...),
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user_optional),
):
    stmt = select(Writeup).where(Writeup.challenge_id == challenge_id)
    if user is None:
        stmt = stmt.where(Writeup.is_published.is_(True))
    else:
        stmt = stmt.where((Writeup.is_published.is_(True)) | (Writeup.user_id == user.id))
    return db.execute(stmt.order_by(Writeup.created_at.desc())).scalars().all()
