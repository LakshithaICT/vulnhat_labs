import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.flags import hash_flag
from app.core.security import require_admin
from app.db.session import get_db
from app.models.challenge import Challenge, Tag
from app.models.user import User
from app.schemas.challenge import ChallengeAdminOut, ChallengeWriteRequest

router = APIRouter(prefix="/admin/challenges", tags=["admin:challenges"], dependencies=[Depends(require_admin)])


def _to_admin_out(challenge: Challenge) -> ChallengeAdminOut:
    return ChallengeAdminOut(
        id=challenge.id,
        slug=challenge.slug,
        title=challenge.title,
        description_md=challenge.description_md,
        category_id=challenge.category_id,
        difficulty=challenge.difficulty,
        points_base=challenge.points_base,
        flag_type=challenge.flag_type,
        grading_method=challenge.grading_method,
        checkov_check_ids=challenge.checkov_check_ids,
        docker_config_ref=challenge.docker_config_ref,
        terraform_module_ref=challenge.terraform_module_ref,
        requires_lab=challenge.requires_lab,
        lab_ttl_minutes=challenge.lab_ttl_minutes,
        hints_json=challenge.hints_json,
        attachments_json=challenge.attachments_json,
        is_enabled=challenge.is_enabled,
        is_coming_soon=challenge.is_coming_soon,
        is_featured=challenge.is_featured,
        tag_ids=[t.id for t in challenge.tags],
        created_at=challenge.created_at,
        updated_at=challenge.updated_at,
    )


def _apply_write(challenge: Challenge, payload: ChallengeWriteRequest, db: Session) -> None:
    challenge.slug = payload.slug
    challenge.title = payload.title
    challenge.description_md = payload.description_md
    challenge.category_id = payload.category_id
    challenge.difficulty = payload.difficulty
    challenge.points_base = payload.points_base
    challenge.flag_type = payload.flag_type
    if payload.static_flag_plain:
        challenge.static_flag_hash = hash_flag(payload.static_flag_plain)
    challenge.grading_method = payload.grading_method
    challenge.checkov_check_ids = payload.checkov_check_ids
    challenge.docker_config_ref = payload.docker_config_ref
    challenge.terraform_module_ref = payload.terraform_module_ref
    challenge.requires_lab = payload.requires_lab
    challenge.lab_ttl_minutes = payload.lab_ttl_minutes
    challenge.hints_json = [h.model_dump() for h in payload.hints_json]
    challenge.attachments_json = [a.model_dump() for a in payload.attachments_json]
    challenge.is_enabled = payload.is_enabled
    challenge.is_coming_soon = payload.is_coming_soon
    challenge.is_featured = payload.is_featured

    if payload.tag_ids:
        tags = list(db.execute(select(Tag).where(Tag.id.in_(payload.tag_ids))).scalars())
    else:
        tags = []
    challenge.tags = tags


@router.get("", response_model=list[ChallengeAdminOut])
def list_all_challenges(db: Session = Depends(get_db)):
    challenges = db.execute(
        select(Challenge).options(selectinload(Challenge.tags)).order_by(Challenge.created_at.desc())
    ).scalars()
    return [_to_admin_out(c) for c in challenges]


@router.post("", response_model=ChallengeAdminOut, status_code=status.HTTP_201_CREATED)
def create_challenge(payload: ChallengeWriteRequest, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    if db.execute(select(Challenge).where(Challenge.slug == payload.slug)).scalars().first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slug already in use")

    challenge = Challenge(created_by=admin.id)
    _apply_write(challenge, payload, db)
    db.add(challenge)
    db.commit()
    db.refresh(challenge)
    return _to_admin_out(challenge)


@router.get("/{challenge_id}", response_model=ChallengeAdminOut)
def get_challenge_admin(challenge_id: uuid.UUID, db: Session = Depends(get_db)):
    challenge = db.get(Challenge, challenge_id)
    if challenge is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Challenge not found")
    return _to_admin_out(challenge)


@router.patch("/{challenge_id}", response_model=ChallengeAdminOut)
def update_challenge(challenge_id: uuid.UUID, payload: ChallengeWriteRequest, db: Session = Depends(get_db)):
    challenge = db.get(Challenge, challenge_id)
    if challenge is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Challenge not found")

    existing = db.execute(select(Challenge).where(Challenge.slug == payload.slug, Challenge.id != challenge_id)).scalars().first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slug already in use")

    _apply_write(challenge, payload, db)
    db.commit()
    db.refresh(challenge)
    return _to_admin_out(challenge)


@router.delete("/{challenge_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_challenge(challenge_id: uuid.UUID, db: Session = Depends(get_db)):
    challenge = db.get(Challenge, challenge_id)
    if challenge is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Challenge not found")
    db.delete(challenge)
    db.commit()
