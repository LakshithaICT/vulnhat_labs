import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.challenge import Challenge
from app.models.lab_instance import ACTIVE_LAB_STATUSES, LabInstance
from app.models.user import User
from app.schemas.lab import LabInstanceOut
from app.services.orchestrator.lab_service import LabCapacityError, destroy_lab, start_lab

router = APIRouter(prefix="/labs", tags=["labs"])


def _to_out(instance: LabInstance) -> LabInstanceOut:
    ttyd_url_path = None
    if instance.connection_info_json:
        ttyd_url_path = instance.connection_info_json.get("ttyd_url_path")
    return LabInstanceOut(
        id=instance.id,
        challenge_id=instance.challenge_id,
        status=instance.status,
        ttyd_url_path=ttyd_url_path,
        requested_at=instance.requested_at,
        started_at=instance.started_at,
        expires_at=instance.expires_at,
        error_message=instance.error_message,
    )


@router.post("/{slug}/start", response_model=LabInstanceOut)
def start(slug: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    challenge = db.execute(
        select(Challenge).where(Challenge.slug == slug, Challenge.is_enabled.is_(True))
    ).scalars().one_or_none()
    if challenge is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Challenge not found")
    if not challenge.requires_lab:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This challenge has no lab")
    if challenge.is_coming_soon:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This challenge isn't open yet")

    existing = db.execute(
        select(LabInstance).where(LabInstance.user_id == user.id, LabInstance.status.in_(ACTIVE_LAB_STATUSES))
    ).scalars().first()
    if existing:
        if existing.challenge_id == challenge.id:
            return _to_out(existing)
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have an active lab running. Destroy it before starting another.",
        )

    try:
        instance = start_lab(db, user=user, challenge=challenge)
    except LabCapacityError as exc:
        if exc.reason == "user_already_has_active_lab":
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="You already have an active lab running.") from exc
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Labs are at capacity, try again shortly.") from exc

    return _to_out(instance)


@router.get("/{instance_id}/status", response_model=LabInstanceOut)
def get_status(instance_id: uuid.UUID, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    instance = db.get(LabInstance, instance_id)
    if instance is None or (instance.user_id != user.id and user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lab instance not found")
    return _to_out(instance)


@router.delete("/{instance_id}", response_model=LabInstanceOut)
def destroy(instance_id: uuid.UUID, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    instance = db.get(LabInstance, instance_id)
    if instance is None or (instance.user_id != user.id and user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lab instance not found")

    destroy_lab(db, instance)
    db.refresh(instance)
    return _to_out(instance)
