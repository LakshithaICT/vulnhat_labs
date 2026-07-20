from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.announcement import Announcement
from app.schemas.misc import AnnouncementOut

router = APIRouter(prefix="/announcements", tags=["announcements"])


@router.get("/motd", response_model=AnnouncementOut | None)
def get_motd(db: Session = Depends(get_db)):
    return db.execute(
        select(Announcement).where(Announcement.is_motd.is_(True), Announcement.is_active.is_(True))
    ).scalars().first()
