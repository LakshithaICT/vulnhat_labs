import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.security import require_admin
from app.db.session import get_db
from app.models.announcement import Announcement
from app.models.user import User
from app.schemas.misc import AnnouncementOut, AnnouncementWrite

router = APIRouter(prefix="/admin/announcements", tags=["admin:announcements"], dependencies=[Depends(require_admin)])


def _unset_other_motds(db: Session, keep_id: uuid.UUID | None) -> None:
    stmt = update(Announcement).where(Announcement.is_motd.is_(True)).values(is_motd=False)
    if keep_id is not None:
        stmt = stmt.where(Announcement.id != keep_id)
    db.execute(stmt)


@router.get("", response_model=list[AnnouncementOut])
def list_announcements(db: Session = Depends(get_db)):
    return db.execute(select(Announcement).order_by(Announcement.created_at.desc())).scalars().all()


@router.post("", response_model=AnnouncementOut, status_code=status.HTTP_201_CREATED)
def create_announcement(payload: AnnouncementWrite, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    announcement = Announcement(**payload.model_dump(), created_by=admin.id)
    db.add(announcement)
    db.flush()
    if announcement.is_motd:
        _unset_other_motds(db, keep_id=announcement.id)
    db.commit()
    db.refresh(announcement)
    return announcement


@router.patch("/{announcement_id}", response_model=AnnouncementOut)
def update_announcement(announcement_id: uuid.UUID, payload: AnnouncementWrite, db: Session = Depends(get_db)):
    announcement = db.get(Announcement, announcement_id)
    if announcement is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Announcement not found")

    for key, value in payload.model_dump().items():
        setattr(announcement, key, value)
    if announcement.is_motd:
        _unset_other_motds(db, keep_id=announcement.id)
    db.commit()
    db.refresh(announcement)
    return announcement


@router.delete("/{announcement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_announcement(announcement_id: uuid.UUID, db: Session = Depends(get_db)):
    announcement = db.get(Announcement, announcement_id)
    if announcement is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Announcement not found")
    db.delete(announcement)
    db.commit()
