import logging
from datetime import datetime, timezone

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from sqlalchemy import select

from app.config import get_settings
from app.db.session import SessionLocal
from app.models.lab_instance import LabInstance
from app.services.orchestrator.lab_service import destroy_lab

logger = logging.getLogger("vulnhat.reaper")

_scheduler: AsyncIOScheduler | None = None


def _sweep_expired_labs() -> None:
    db = SessionLocal()
    try:
        expired = db.execute(
            select(LabInstance).where(
                LabInstance.status == "running", LabInstance.expires_at < datetime.now(timezone.utc)
            )
        ).scalars().all()
        for instance in expired:
            try:
                destroy_lab(db, instance)
                logger.info("reaper: destroyed expired lab %s", instance.id)
            except Exception:
                logger.exception("reaper: failed to destroy expired lab %s", instance.id)
    finally:
        db.close()


def start_reaper() -> None:
    global _scheduler
    settings = get_settings()
    _scheduler = AsyncIOScheduler()
    _scheduler.add_job(_sweep_expired_labs, "interval", seconds=settings.reaper_interval_seconds, id="lab_reaper")
    _scheduler.start()


def stop_reaper() -> None:
    if _scheduler is not None:
        _scheduler.shutdown(wait=False)
