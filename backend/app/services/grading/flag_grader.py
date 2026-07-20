import hmac
import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.flags import hash_flag
from app.models.challenge import Challenge
from app.models.lab_instance import LabInstance


def grade_dynamic_flag(db: Session, *, user_id: uuid.UUID, challenge_id: uuid.UUID, submitted_value: str) -> tuple[bool, uuid.UUID | None]:
    """Compares against the most recent lab instance's per-instance flag —
    the anti-cheat property: a flag leaked from one user's instance won't
    match anyone else's, since each instance gets its own token_hex value."""
    instance = db.execute(
        select(LabInstance)
        .where(LabInstance.user_id == user_id, LabInstance.challenge_id == challenge_id)
        .order_by(LabInstance.requested_at.desc())
    ).scalars().first()

    if instance is None or instance.instance_flag is None:
        return False, None

    is_correct = hmac.compare_digest(submitted_value.strip(), instance.instance_flag)
    return is_correct, instance.id


def grade_static_flag(challenge: Challenge, submitted_value: str) -> bool:
    if not challenge.static_flag_hash:
        return False
    return hmac.compare_digest(hash_flag(submitted_value), challenge.static_flag_hash)
