import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import require_admin
from app.db.session import get_db
from app.models.challenge import Challenge
from app.models.lab_instance import LabInstance
from app.models.user import User
from app.schemas.admin import AdminLabInstanceOut
from app.services.orchestrator.lab_service import destroy_lab

router = APIRouter(prefix="/admin/labs", tags=["admin:labs"], dependencies=[Depends(require_admin)])


@router.get("", response_model=list[AdminLabInstanceOut])
def list_labs(db: Session = Depends(get_db)):
    rows = db.execute(
        select(LabInstance, User, Challenge)
        .join(User, User.id == LabInstance.user_id)
        .join(Challenge, Challenge.id == LabInstance.challenge_id)
        .order_by(LabInstance.requested_at.desc())
    ).all()
    return [
        AdminLabInstanceOut(
            id=instance.id,
            user_email=user.email,
            challenge_slug=challenge.slug,
            status=instance.status,
            ttyd_host_port=instance.ttyd_host_port,
            requested_at=instance.requested_at,
            started_at=instance.started_at,
            expires_at=instance.expires_at,
            error_message=instance.error_message,
        )
        for instance, user, challenge in rows
    ]


@router.post("/{instance_id}/destroy", status_code=status.HTTP_204_NO_CONTENT)
def force_destroy(instance_id: uuid.UUID, db: Session = Depends(get_db)):
    instance = db.get(LabInstance, instance_id)
    if instance is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lab instance not found")
    destroy_lab(db, instance)
