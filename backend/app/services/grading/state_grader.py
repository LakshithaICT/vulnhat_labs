import uuid

from sqlalchemy.orm import Session

from app.models.challenge import Challenge


def grade_state(db: Session, *, user_id: uuid.UUID, challenge: Challenge) -> bool:
    """Interface for future state-based challenges (e.g. inspecting a running
    lab's filesystem/service state via the same Docker client the
    orchestrator uses). Not used by either required example challenge — kept
    here so the admin CRUD's grading-method dropdown is a real, implemented
    option rather than a decorative one."""
    raise NotImplementedError("State-based grading has no challenges wired up yet")
